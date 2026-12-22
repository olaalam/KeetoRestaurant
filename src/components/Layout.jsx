import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, Outlet, Navigate } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "./AppSidebar";
import useSidebarStore from "@/store/useSidebarStore";
import useAuthStore from "@/store/useAuthStore";
import { LogOut, ChevronLeft, ChevronRight, UserCircle2, Bell, ShoppingBag, XCircle, Sun, Moon, Tag, Menu } from "lucide-react";
import useThemeStore from "@/store/useThemeStore";
import { Switch } from "@/components/ui/switch";
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useGet } from "@/hooks/useGet";
import api from "@/api/axios";
import LanguageSwitcher from "./LanguageSwitcher";
import { useTranslation } from "@/hooks/useTranslation";
import { getModules } from "@/config/modules";
import {
  filterModulesByPermissions,
  getPermissionKey,
  hasExplicitPermission,
  hasPermission,
} from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useNotifications } from "@/context/NotificationContext";

export default function Layout() {
  const storedModule = useSidebarStore((state) => state.activeModule);
  const setActiveModule = useSidebarStore((state) => state.setActiveModule);
  const { setLogout, user, refreshToken } = useAuthStore((state) => state);
  const { t, isRTL } = useTranslation();
  const { theme, setTheme } = useThemeStore();
  const canViewNotifications = hasPermission(user, "notification", "View");

  const handleLogout = async () => {
    try {
      await api.post('/api/restaurant/auth/logout', {
        refreshToken,
        deviceType: 'web',
      });
    } catch (error) {
      toast.error(error?.response?.data?.error?.message || 'Failed to log out');
    } finally {
      setLogout();
      navigate('/login', { replace: true });
    }
  };

  // ---- Restaurant / Branch Online / Offline Status ----
  const { data: settingsRes, refetch: refetchSettings } = useGet(
    "restaurant-settings",
    "/api/restaurant/restaurantsetting"
  );
  const branchId = user?.branchId;

  const [isOnline, setIsOnline] = useState(
    branchId ? user?.status !== "inactive" : !settingsRes?.data?.settings?.isTemporarilyClosed
  );

  useEffect(() => {
    if (branchId) {
      setIsOnline(user?.status !== "inactive");
    } else if (settingsRes?.data?.settings) {
      setIsOnline(!settingsRes.data.settings.isTemporarilyClosed);
    }
  }, [user?.status, settingsRes, branchId]);

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [branchInactiveModalOpen, setBranchInactiveModalOpen] = useState(false);
  const [inactiveReason, setInactiveReason] = useState("");

  const handleStatusToggle = (checked) => {
    if (!hasExplicitPermission(user, "restaurantsetting", checked ? "open" : "close")) return;

    if (branchId && !checked) {
      setInactiveReason("");
      setBranchInactiveModalOpen(true);
      return;
    }
    executeStatusUpdate(checked, undefined);
  };

  const executeStatusUpdate = async (checked, reason) => {
    setIsUpdatingStatus(true);
    setIsOnline(checked);

    try {
      if (branchId) {
        await api.put(`/api/restaurant/branches/${branchId}`, {
          status: checked ? "active" : "inactive",
          inactiveReason: checked ? undefined : (reason || "11"),
        });
        await api.get("/api/restaurant/branches");
      } else {
        await api.put(`/api/restaurant/restaurantsetting`, {
          settings: {
            isTemporarilyClosed: !checked,
          },
        });
      }

      toast.success(
        checked
          ? t("restaurantIsNowOnline🟢") || "المطعم الآن متصل أونلاين 🟢"
          : t("restaurantIsNowOffline🔴") || "المطعم الآن مغلق أوفلاين 🔴"
      );
      refetchSettings();
    } catch (error) {
      console.error("Error updating status:", error);
      setIsOnline(!checked);
      toast.error(t("failedToUpdateStatus") || "فشل في تغيير حالة المطعم");
    } finally {
      setIsUpdatingStatus(false);
      setBranchInactiveModalOpen(false);
    }
  };

  const allModules = getModules(t);
  const translatedModules = filterModulesByPermissions(user, allModules);
  const activeModule = storedModule
    ? translatedModules.find((m) => m.key === storedModule.key) || storedModule
    : null;

  const restaurantName = user?.restaurantName || "Keeto";
  const branchName = user?.branchName || user?.branch?.name;

  const location = useLocation();
  const navigate = useNavigate();

  const routeItem = allModules
    .flatMap((module) => module.items || [])
    .find((item) => {
      const urls = [item.url, ...(item.subItems?.map((subItem) => subItem.url) || [])];
      return urls.some((url) => url && (location.pathname === url || location.pathname.startsWith(`${url}/`)));
    });
  const routePermissionKey = getPermissionKey(routeItem) ||
    getPermissionKey(routeItem?.subItems?.find((subItem) => location.pathname.startsWith(subItem.url)));
  const canAccessRoute = !routePermissionKey || hasPermission(user, routePermissionKey, "View");
  const canManageStoreStatus =
    hasExplicitPermission(user, "restaurantsetting", "open") &&
    hasExplicitPermission(user, "restaurantsetting", "close");

  // ── Notification Sound ───────────────────────────────────────────────────
  const audioRef = useRef(null);
  const cancelAudioRef = useRef(null);

  useEffect(() => {
    const notificationAudio = new Audio("/sounds/notification.wav");
    const cancelAudio = new Audio("/sounds/CancelSound.mp3");
    const audios = [notificationAudio, cancelAudio];

    audios.forEach((audio) => {
      audio.volume = 0.7;
      audio.load();
    });
    audioRef.current = notificationAudio;
    cancelAudioRef.current = cancelAudio;

    const unlock = () => {
      audios.forEach((audio) => {
        const volume = audio.volume;
        audio.volume = 0;
        audio.play().then(() => {
          audio.pause();
          audio.currentTime = 0;
          audio.volume = volume;
        }).catch(() => {
          audio.volume = volume;
        });
      });
      window.removeEventListener("click", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("click", unlock);
    window.addEventListener("keydown", unlock);

    return () => {
      window.removeEventListener("click", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const playNotificationSound = (notification) => {
    try {
      const notificationType = typeof notification?.data?.type === "string"
        ? notification.data.type.toLowerCase().replace(/[\s-]+/g, "_")
        : "";
      const isCancelOrPendingPayment = [
        "cancel",
        "pending_payment",
        "payment_pending",
        "payment_issue",
      ].includes(notificationType);
      const audio = isCancelOrPendingPayment ? cancelAudioRef.current : audioRef.current;

      if (audio) {
        audio.currentTime = 0;
        audio.play().catch((e) => console.warn("Notification sound failed:", e));
      }
    } catch (e) {
      console.warn("Notification sound failed:", e);
    }
  };

  // ── Notification state from context (Socket.IO + REST) ───────────────────
  const {
    notifications,
    unreadCount,
    isLoading: isLoadingNotifications,
    markAsRead: ctxMarkAsRead,
    markAllAsRead: ctxMarkAllAsRead,
  } = useNotifications();

  const totalItems = unreadCount;
  const isMarkingAll = false; // optimistic via context

  const handleMarkAllRead = () => ctxMarkAllAsRead();
  const handleMarkAsRead  = (id) => ctxMarkAsRead(id);

  // ── Live socket popup: listen for the custom event emitted by context ────
  const [newOrderPopup, setNewOrderPopup] = useState({
    open: false,
    count: 0,
    latestNotification: null
  });

  useEffect(() => {
    if (!canViewNotifications) return;

    const handler = (e) => {
      const n = e.detail;
      setNewOrderPopup({
        open: true,
        count: unreadCount + 1,
        latestNotification: n,
      });
      playNotificationSound(n);
    };

    window.addEventListener("keeto:notification", handler);
    return () => window.removeEventListener("keeto:notification", handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canViewNotifications, unreadCount]);

  const handleBack = () => {
    const branchSettingMatch = location.pathname.match(/^(\/branches\/setting)\/edit\/([^/]+)$/);
    if (branchSettingMatch) {
      navigate(`/branches/setting/${branchSettingMatch[2]}`, {
        state: {
          highlightedId: branchSettingMatch[2],
          pageIndex: location.state?.fromPage,
        },
      });
      return;
    }

    const editMatch = location.pathname.match(/^(\/.*?)\/edit\/([^/]+)$/);
    if (editMatch) {
      const parentPath = editMatch[1];
      const editId = editMatch[2];
      navigate(parentPath, {
        state: {
          highlightedId: editId,
          pageIndex: location.state?.fromPage,
          category: location.state?.category,
          subCategory: location.state?.subCategory,
        },
      });
      return;
    }

    const addMatch = location.pathname.match(/^(\/.*?)\/add$/);
    if (addMatch) {
      const parentPath = addMatch[1];
      navigate(parentPath, {
        state: {
          pageIndex: location.state?.fromPage,
          category: location.state?.category,
          subCategory: location.state?.subCategory,
        },
      });
      return;
    }

    if (window.history.length <= 2) {
      navigate("/");
      setActiveModule(null);
    } else {
      navigate(-1);
    }
  };

  useEffect(() => {
    if (location.pathname === "/") {
      setActiveModule(null);
    }
  }, [location.pathname, setActiveModule]);

  const handlePopupClose = () => {
    setNewOrderPopup({ open: false, count: 0, latestNotification: null });
  };

  const isVisaPaymentNotification = (notification) =>
    notification?.data?.type === "payment_issue";

  const isWeightRequestNotification = (notification) =>
    notification?.data?.type === "weight_request_new";

  const navigateToVisaReport = () => {
    const reportModule = translatedModules.find((module) =>
      module.items?.some((item) => item.url === "/visa-repo")
    );
    if (reportModule) {
      setActiveModule(reportModule);
    }
    navigate("/visa-repo");
  };

  const navigateToWeightRequests = () => {
    const weightModule = translatedModules.find(
      (module) =>
        module.key === "weight-requests" ||
        module.key === "weightRequests" ||
        module.path === "/weight-requests" ||
        module.items?.some((item) => item.url === "/weight-requests")
    );
    if (weightModule) {
      setActiveModule(weightModule);
    }
    navigate("/weight-requests");
  };

  const handlePopupCheck = () => {
    const latestNotification = newOrderPopup.latestNotification;
    handlePopupClose();

    if (isVisaPaymentNotification(latestNotification)) {
      navigateToVisaReport();
      return;
    }

    if (isWeightRequestNotification(latestNotification)) {
      navigateToWeightRequests();
      return;
    }

    const orderId = latestNotification?.data?.orderId || notifications[0]?.data?.orderId || "";
    const ordersModule = translatedModules.find(
      (m) =>
        m.key === "orders" ||
        m.key === "orders-management" ||
        m.path === "/orders" ||
        (m.name && m.name.toLowerCase().includes("order"))
    );

    if (ordersModule) {
      setActiveModule(ordersModule);
    }

    if (orderId) {
      navigate(`/orders/details/${orderId}`);
    } else {
      navigate('/orders');
    }
  };

  const isCancelled = newOrderPopup.latestNotification?.data?.type === "cancel";

  return (
    <>
      <TooltipProvider delayDuration={0}>
        <SidebarProvider dir={isRTL ? "rtl" : "ltr"}>
          {activeModule && <AppSidebar side={isRTL ? "right" : "left"} />}
          {canViewNotifications && newOrderPopup.open && (
            <div data-notification-popup className="fixed inset-0 pointer-events-auto flex items-center justify-center bg-black/20 backdrop-blur-[2px] px-4 z-[999999999]">
              <div className={`w-full max-w-2xl rounded-2xl border ${isCancelled ? 'border-red-300 dark:border-red-500/50' : 'border-yellow-200 dark:border-yellow-500/30'} bg-white/95 dark:bg-slate-900/95 shadow-[0_20px_60px_rgba(15,23,42,0.18)] dark:shadow-none p-6 sm:p-7`}>

                <div className="flex items-center justify-center gap-3 mb-5 text-slate-800 dark:text-slate-200">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${isCancelled ? 'bg-red-500 text-white' : 'bg-primary text-primary-foreground'} shadow-sm`}>
                    {isCancelled ? <XCircle size={24} /> : <Bell size={22} />}
                  </div>
                  <span className={`text-2xl font-black tracking-tight ${isCancelled ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'}`}>
                    {isCancelled
                      ? t("orderCancelledTitle") || "Order Cancelled ❌"
                      : (t("notifications") || "Notifications")}
                  </span>
                </div>

                <div className="flex flex-col items-center justify-center text-center text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-200 leading-relaxed gap-2">
                  {isCancelled ? (
                    <>
                      <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/50 px-4 py-2 rounded-2xl border border-red-200 dark:border-red-900">
                        <span className="text-slate-500 text-lg">
                          {t("orderNumberLabel") || "Order #"}
                        </span>
                        <span className="text-3xl font-black text-red-600 dark:text-red-400">
                          #{newOrderPopup.latestNotification?.data?.dailyOrderNumber}
                        </span>
                      </div>

                      <span className="text-base font-medium text-slate-600 dark:text-slate-400">
                        {newOrderPopup.latestNotification?.body || t("orderCancelledDefaultDesc")}
                      </span>

                      {newOrderPopup.latestNotification?.data?.reason && (
                        <span className="text-sm font-semibold text-rose-500 bg-rose-50 dark:bg-rose-950/30 px-3 py-1 rounded-xl mt-1">
                          {t("cancelReasonLabel") || "Reason"}: {newOrderPopup.latestNotification.data.reason}
                        </span>
                      )}
                    </>
                  ) : (
                    <span>
                      {t("newOrdersCountMessage")
                        ? t("newOrdersCountMessage").replace("{count}", newOrderPopup.count)
                        : `You have ${newOrderPopup.count} new order alert(s).`}
                    </span>
                  )}
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    onClick={handlePopupClose}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-3 text-base font-bold text-slate-700 dark:text-slate-300 shadow-sm transition hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    {t("close") || "Close"}
                  </button>

                  <button
                    onClick={handlePopupCheck}
                    className={`flex-1 rounded-xl ${isCancelled ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-primary hover:brightness-95 text-primary-foreground'} px-4 py-3 text-base font-bold shadow-sm transition`}
                  >
                    {t("checkDetails") || "Check Details"}
                  </button>
                </div>
              </div>
            </div>
          )}

          <main className="relative flex flex-col flex-1 min-w-0 max-h-screen overflow-hidden bg-background">
            <header className="flex-none sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="flex items-center justify-between gap-2 px-2 sm:px-4 py-2 w-full">

                {/* Left Section: Logo & Brand */}
                <div className="flex items-center gap-2 sm:gap-4">
                  <button
                    onClick={() => navigate("/")}
                    className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 transition-opacity hover:opacity-90 focus:outline-none shrink-0"
                  >
                    {(user?.restaurantLogo || user?.restaurant?.restaurantLogo) && (
                      <>
                        <img
                          className="h-6 md:h-8 lg:h-9 w-auto max-w-[56px] md:max-w-[90px] lg:max-w-[110px] object-contain rounded-md"
                          src={user?.restaurantLogo || user?.restaurant?.restaurantLogo}
                          alt={restaurantName || "Restaurant Logo"}
                        />
                        <div className="h-5 w-px bg-slate-300 dark:bg-slate-700" />
                      </>
                    )}
                    <img
                      className="h-6 sm:h-7 md:h-8 lg:h-9 w-auto max-w-[64px] sm:max-w-[80px] lg:max-w-[110px] object-contain"
                      src="/logo.webp"
                      alt="Keeto Logo"
                    />
                  </button>

                  {!activeModule && (
                    <div className="hidden md:flex items-center gap-2 truncate border-s border-slate-200 dark:border-slate-700 ps-2 sm:ps-3">
                      <div className="flex flex-col truncate">
                        <span className="font-bold text-xs sm:text-base tracking-tight text-slate-800 dark:text-slate-100 truncate">
                          {t("home")}
                        </span>
                        <span className="text-[9px] sm:text-xs text-muted-foreground font-medium truncate">
                          {restaurantName} {branchName ? `- ${branchName}` : ""}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Section: Desktop & Mobile Layout */}
                <div className="flex items-center gap-1.5 sm:gap-2">

                  {/* --- DESKTOP VIEW (Visible on sm and above) --- */}
                  <div className="hidden sm:flex items-center gap-2">
                    {/* STORE / BRANCH ONLINE / OFFLINE SWITCH */}
                    <div
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-1.5 rounded-full border transition-all duration-300 shadow-sm shrink-0",
                        isOnline
                          ? "bg-emerald-50/70 border-emerald-200/80 dark:bg-emerald-950/20 dark:border-emerald-800/40"
                          : "bg-rose-50/70 border-rose-200/80 dark:bg-rose-950/20 dark:border-rose-800/40"
                      )}
                    >
                      <span className="relative flex h-2.5 w-2.5 shrink-0 rounded-full">
                        <span
                          className={cn(
                            "inline-flex h-full w-full rounded-full",
                            isOnline ? "bg-emerald-500" : "bg-rose-500"
                          )}
                        />
                        {isOnline && (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        )}
                      </span>

                      <span
                        className={cn(
                          "text-xs font-bold leading-none whitespace-nowrap",
                          isOnline ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"
                        )}
                      >
                        {isOnline ? (t("Online") || "Online") : (t("Offline") || "Offline")}
                      </span>

                      {canManageStoreStatus && (
                        <div className="flex items-center justify-center shrink-0 ms-1" dir="ltr">
                          <Switch
                            checked={isOnline}
                            disabled={isUpdatingStatus}
                            onCheckedChange={handleStatusToggle}
                            className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-rose-400"
                          />
                        </div>
                      )}
                    </div>

                    {/* Product Pricing Navlink */}
                    <button
                      onClick={() => {
                        const pricingModule = translatedModules.find(
                          (m) =>
                            m.key === "product-pricing" ||
                            m.key === "productPricing" ||
                            m.key === "pricing" ||
                            m.path === "/product-pricing" ||
                            m.path === "/pricing" ||
                            (m.name && m.name.toLowerCase().includes("pricing"))
                        );
                        if (pricingModule) setActiveModule(pricingModule);
                        navigate("/pricing-product");
                      }}
                      className="flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-primary shadow-sm transition-all duration-200 hover:bg-primary hover:text-white active:scale-95"
                      title={t("productPricing") || "Product Pricing"}
                    >
                      <Tag className="w-4 h-4 shrink-0" />
                      <span className="text-sm font-medium whitespace-nowrap">
                        {t("productPricing") || "Product Pricing"}
                      </span>
                    </button>

                    {/* Orders Navlink */}
                    <button
                      onClick={() => {
                        const ordersModule = translatedModules.find(
                          (m) =>
                            m.key === "orders" ||
                            m.key === "orders-management" ||
                            m.path === "/orders" ||
                            (m.name && m.name.toLowerCase().includes("order"))
                        );
                        if (ordersModule) setActiveModule(ordersModule);
                        navigate("/orders");
                      }}
                      className="flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary/10 px-3.5 py-1.5 text-primary shadow-sm transition-all duration-200 hover:bg-primary hover:text-white active:scale-95"
                      title={t("orders") || "Orders"}
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span className="text-sm font-medium whitespace-nowrap">
                        {t("orders") || "Orders"}
                      </span>
                    </button>

                    <div className="shrink-0 scale-95 origin-center">
                      <LanguageSwitcher />
                    </div>

                    <button
                      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                      className="shrink-0 rounded-full p-2 text-slate-600 hover:text-primary hover:bg-accent dark:text-slate-300 dark:hover:text-primary transition-colors cursor-pointer"
                      title={theme === "dark" ? (t("lightMode") || "Light Mode") : (t("darkMode") || "Dark Mode")}
                    >
                      {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                  </div>

                  {/* --- MOBILE TOGGLE MENU (3 lines / Hamburger Menu - Visible only on mobile < sm) --- */}
                  <div className="flex sm:hidden items-center">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className="flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-accent dark:text-slate-200 transition-colors"
                          title="Menu"
                        >
                          <Menu className="w-6 h-6" />
                        </button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end" className="w-64 rounded-xl p-3 shadow-xl z-[100] space-y-3">
                        {/* 1. Online / Offline Status Switch inside Mobile Menu */}
                        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border">
                          <div className="flex items-center gap-2">
                            <span className={cn("h-2.5 w-2.5 rounded-full", isOnline ? "bg-emerald-500" : "bg-rose-500")} />
                            <span className="text-xs font-bold">
                              {isOnline ? (t("Online") || "Online") : (t("Offline") || "Offline")}
                            </span>
                          </div>
                          {canManageStoreStatus && (
                            <div dir="ltr">
                              <Switch
                                checked={isOnline}
                                disabled={isUpdatingStatus}
                                onCheckedChange={handleStatusToggle}
                              />
                            </div>
                          )}
                        </div>

                        {/* 2. Product Pricing Link */}
                        <DropdownMenuItem
                          onClick={() => {
                            const pricingModule = translatedModules.find(
                              (m) => m.key === "product-pricing" || m.key === "productPricing" || m.key === "pricing" || m.path === "/product-pricing"
                            );
                            if (pricingModule) setActiveModule(pricingModule);
                            navigate("/pricing-product");
                          }}
                          className="cursor-pointer flex items-center gap-2 font-medium"
                        >
                          <Tag className="w-4 h-4 text-primary" />
                          <span>{t("productPricing") || "Product Pricing"}</span>
                        </DropdownMenuItem>

                        {/* 3. Orders Link */}
                        <DropdownMenuItem
                          onClick={() => {
                            const ordersModule = translatedModules.find(
                              (m) => m.key === "orders" || m.key === "orders-management" || m.path === "/orders"
                            );
                            if (ordersModule) setActiveModule(ordersModule);
                            navigate("/orders");
                          }}
                          className="cursor-pointer flex items-center gap-2 font-medium"
                        >
                          <ShoppingBag className="w-4 h-4 text-primary" />
                          <span>{t("orders") || "Orders"}</span>
                        </DropdownMenuItem>

                        <div className="border-t pt-2 flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">{t("language") || "Language"}</span>
                          <LanguageSwitcher />
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs text-muted-foreground">{t("theme") || "Theme"}</span>
                          <button
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md bg-accent"
                          >
                            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                            <span>{theme === "dark" ? t("lightMode") : t("darkMode")}</span>
                          </button>
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {canViewNotifications && <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="relative shrink-0 rounded-full p-2 hover:bg-accent transition-colors">
                        <Bell className="w-5 h-5 text-slate-600 hover:text-primary transition-colors" />

                        {totalItems > 0 && (
                          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm border border-white dark:border-slate-900">
                            {totalItems > 99 ? '99+' : totalItems}
                          </span>
                        )}
                      </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-72 sm:w-80 md:w-96 rounded-xl p-0 shadow-lg z-[100]">
                      <div className="flex items-center justify-between px-4 py-3 border-b bg-slate-50/50 rounded-t-xl">
                        <span className="font-semibold text-slate-800">{t("notifications")}</span>
                        <button
                          onClick={handleMarkAllRead}
                          disabled={isMarkingAll || unreadCount === 0}
                          className="text-xs font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {isMarkingAll ? t("updating") : t("markAllRead")}
                        </button>
                      </div>

                      <div className="max-h-[350px] sm:max-h-[400px] overflow-y-auto">
                        {isLoadingNotifications ? (
                          <div className="p-8 text-center text-sm text-slate-500">{t("loadingNotifications")}</div>
                        ) : notifications.length === 0 ? (
                          <div className="p-8 text-center text-sm text-slate-500">{t("noNotifications")}</div>
                        ) : (
                          notifications.map((notification) => (
                            <div
                              key={notification.id}
                              onClick={() => {
                                if (isVisaPaymentNotification(notification)) {
                                  navigateToVisaReport();
                                } else if (isWeightRequestNotification(notification)) {
                                  navigateToWeightRequests();
                                } else {
                                  const orderId = notification?.data?.orderId;
                                  if (orderId) {
                                    const ordersModule = translatedModules.find(
                                      (m) =>
                                        m.key === "orders" ||
                                        m.key === "orders-management" ||
                                        m.path === "/orders" ||
                                        (m.name && m.name.toLowerCase().includes("order"))
                                    );
                                    if (ordersModule) {
                                      setActiveModule(ordersModule);
                                    }
                                    navigate(`/orders/details/${orderId}`);
                                  }
                                }
                                if (!notification.isRead) {
                                  handleMarkAsRead(notification.id);
                                }
                              }}
                              className={`p-3 sm:p-4 border-b last:border-b-0 flex flex-col gap-1 transition-colors cursor-pointer ${notification.isRead ? 'bg-white hover:bg-slate-50' : 'bg-blue-50/50 hover:bg-blue-50'}`}
                            >
                              <div className="flex justify-between items-start gap-2">
                                <h4 className={`text-xs sm:text-sm leading-tight ${notification.isRead ? 'font-medium text-slate-700' : 'font-bold text-slate-900'}`}>
                                  {notification.title}
                                </h4>

                                {!notification.isRead && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleMarkAsRead(notification.id);
                                    }}
                                    className="shrink-0 text-[10px] font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded hover:bg-blue-200 transition-colors"
                                  >
                                    {t("markRead")}
                                  </button>
                                )}
                              </div>
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {notification.body}
                              </p>
                              <span className="text-[10px] text-slate-400 mt-0.5">
                                {new Date(notification.createdAt).toLocaleString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                      {/* View all link */}
                      <div className="px-4 py-2 border-t bg-slate-50/50 rounded-b-xl">
                        <button
                          onClick={() => navigate("/notifications")}
                          className="w-full text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors text-center"
                        >
                          {t("viewAllNotifications") || "View all notifications →"}
                        </button>
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>}

                  {/* Profile Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="shrink-0 rounded-full p-1 hover:bg-accent transition-colors">
                        <UserCircle2 className="w-7 h-7 sm:w-8 sm:h-8 text-slate-600 hover:text-primary transition-colors" />
                      </button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end" className="w-48 sm:w-52 rounded-xl z-[100]">
                      <DropdownMenuItem
                        onClick={() => navigate("/profile")}
                        className="cursor-pointer flex items-center gap-2"
                      >
                        <UserCircle2 size={16} />
                        <span>{t("profile")}</span>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={handleLogout}
                        className="cursor-pointer flex items-center gap-2 text-red-600 focus:text-red-600"
                      >
                        <LogOut size={16} />
                        <span>{t("logout")}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                </div>

              </div>

              {activeModule && (
                <div className="flex min-h-10 sm:min-h-12 items-center gap-1.5 sm:gap-2.5 border-t bg-muted/30 px-3 py-1.5 sm:px-6">
                  <SidebarTrigger className="shrink-0" />

                  <button
                    onClick={handleBack}
                    className="p-1 sm:p-1.5 rounded-md hover:bg-accent shrink-0 transition-colors group/back"
                    title={t("goBack") || "Go back"}
                  >
                    {isRTL ? (
                      <ChevronRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-muted-foreground group-hover/back:text-primary transition-transform group-hover/back:translate-x-0.5" />
                    ) : (
                      <ChevronLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-muted-foreground group-hover/back:text-primary transition-transform group-hover/back:-translate-x-0.5" />
                    )}
                  </button>

                  <span
                    aria-hidden="true"
                    className="h-4 sm:h-5 w-1 shrink-0 rounded-full bg-primary"
                  />

                  <span className="min-w-0 truncate text-sm sm:text-base font-semibold tracking-tight text-foreground">
                    {activeModule.name}
                  </span>
                </div>
              )}
            </header>

            <div className="min-h-0 flex-1 overflow-auto bg-slate-50/30 dark:bg-transparent">
              <div className="h-full p-3 sm:p-6">
                {canAccessRoute ? <Outlet /> : <Navigate to="/" replace />}
              </div>
            </div>
          </main>
        </SidebarProvider>
      </TooltipProvider>

      <Dialog open={branchInactiveModalOpen} onOpenChange={setBranchInactiveModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("enterInactiveReason") || "ادخل سبب قفل الفرع"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {t("inactiveReason") || "سبب الإغلاق"}:
            </label>
            <Input
              value={inactiveReason}
              onChange={(e) => setInactiveReason(e.target.value)}
              placeholder={t("enterReasonPlaceholder") || "اكتب سبب إغلاق الفرع هنا..."}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBranchInactiveModalOpen(false)}>
              {t("cancel") || "إلغاء"}
            </Button>
            <Button
              onClick={() => executeStatusUpdate(false, inactiveReason)}
              disabled={!inactiveReason.trim()}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t("confirmAndClose") || "تأكيد الإغلاق"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
