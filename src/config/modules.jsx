import {
  LayoutDashboard,
  UserCog,
  Library,
  Utensils,
  Settings2,
  Truck,
  Beef,
  ShieldCheck,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Package,
  CheckCheck,
  XCircle,
  Ban,
  Undo2,
  Award,
  Smartphone,
} from "lucide-react";
import keetoImage from "../../public/WhatsApp Image 2026-05-18 at 11.27.30 AM.jpeg";

const KeetoIcon = ({ className }) => (
  <img
    src="/WhatsApp Image 2026-05-18 at 11.27.30 AM.jpeg" // المسار المباشر من مجلد public
    alt="Keeto"
    className={`w-5 h-5 h-5 object-contain shrink-0 rounded-sm ${className || ""}`}
  />
);

export const getModules = (t, orderCounts = {}) => {
  // التأكد من وجود البيانات وتجنب أي خطأ ReferenceError
  const counts = orderCounts.statusCounts || {};

  // تعريف المتغيرات بوضوح وتوفير قيم افتراضية 0
  const totalOrders = orderCounts.totalOrders || 0;
  const pending = counts.pending || 0;
  const accepted = counts.accepted || 0;
  const preparing = counts.preparing || 0;
  const outDelivery = counts.out_for_delivery || 0;
  const delivered = counts.delivered || 0;
  const cancelled = counts.cancelled || 0;
  const rejected = counts.rejected || 0;
  const refund = counts.refund || 0;

  return [
    {
      name: t("dashboard"),
      key: "dashboard",
      items: [{
        title: t("dashboard"),
        url: "/dashboard",
        icon: LayoutDashboard,
        permissionKey: "dashboard",
      }],
    },
    {
      name: t("order management"),
      key: "order",
      items: [
        {
          title: t("orders"),
          url: "/orders",
          icon: ShoppingBag,
          subItems: [
            { title: `${t("AllOrders")} (${totalOrders})`, url: "/orders", icon: ShoppingBag },
            { title: `${t("pending")} (${pending})`, url: "/orders/pending", icon: Clock },
            { title: `${t("accepted")} (${accepted})`, url: "/orders/accepted", icon: CheckCircle2 },
            { title: `${t("preparing")} (${preparing})`, url: "/orders/preparing", icon: Package },
            { title: `${t("outForDelivery")} (${outDelivery})`, url: "/orders/out-for-delivery", icon: Truck },
            { title: `${t("delivered")} (${delivered})`, url: "/orders/delivered", icon: CheckCheck },
            { title: `${t("cancelled")} (${cancelled})`, url: "/orders/cancelled", icon: XCircle },
            { title: `${t("refund")} (${refund})`, url: "/orders/refund", icon: Undo2 },

          ],
        },
        {
          title: t("redeemPoints") || "Redeem Points", url: "/redeem-points", icon: Award
        },
        { title: t("weightRequest"), url: "/weight-requests", icon: Settings2 },
      ],
    },
    {
      name: t("product management"),
      key: "content",
      items: [
        { title: t("foods"), url: "/foods", icon: Beef },
        { title: t("modifier"), url: "/addons", icon: Settings2 },
        { title: t("ingredientCategories"), url: "/ingredient-category", icon: ShieldCheck },
        { title: t("ingredients"), url: "/ingredients", icon: ShieldCheck },
        { title: t("subCategories"), url: "/sub-categories", icon: Library },
        { title: t("OutOfStock"), url: "/out-of-stock", icon: Library },
        { title: t("PricingProduct"), url: "/pricing-product", icon: Library },


      ],
    },

    {
      name: t("location"),
      key: "location",
      items: [
        { title: t("deliveryZones"), url: "/delivery-zones", icon: Truck },
        { title: t("branches"), url: "/branches", icon: Utensils },
        { title: t("ZoneMap"), url: "/zone-map", icon: Utensils },
      ],
    },
    {
      name: t("Marketing"),
      key: "marketing",
      items: [

        { title: t("offers"), url: "/discount", icon: ShoppingBag },

        { title: t("coupon"), url: "/coupon", icon: ShoppingBag },
        { title: t("freedelivery"), url: "/free-delivery", icon: ShoppingBag },
        { title: t("rating"), url: "/rating", icon: ShoppingBag },
        { title: t("popup"), url: "/popup", icon: ShoppingBag },
        { title: t("banner"), url: "/slider", icon: ShoppingBag },
        { title: t("points"), url: "/points", icon: Beef },
        { title: t("galleryimage"), url: "/image", icon: ShoppingBag },
        { title: t("upselling"), url: "/upselling", icon: ShoppingBag },
        { title: t("bundle"), url: "/bundle", icon: ShoppingBag },
        { title: t("firstOrderDiscount"), url: "/first-order-discounts", icon: ShoppingBag },

        { title: t("pushedNotification") || "إشعار موجه", url: "/push-notification", icon: ShoppingBag },

      ],
    },
    {
      name: t("Users"),
      key: "users",
      items: [
        { title: t("admins"), url: "/admins", icon: UserCog },
        { title: t("deliveryMen"), url: "/delivery-man", icon: UserCog },
        { title: t("cashiers"), url: "/cashiers", icon: UserCog },
        { title: t("users"), url: "/users", icon: UserCog },
        { title: t("blockedusers"), url: "/blocked-users", icon: UserCog }

      ],
    },
    {
      name: t("posAdmin"),
      key: "posAdmin",
      permissionKey: "restaurantsetting",
      items: [
        {
          title: t("cashierMen"),
          url: "/cashier-men",
          icon: UserCog,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("shifts"),
          url: "/shifts",
          icon: Clock,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("deliveryModule"),
          url: "/modules",
          icon: Settings2,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("platforms"),
          url: "/platforms",
          icon: Library,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("halls"),
          url: "/halls",
          icon: Utensils,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("hallTables"),
          url: "/hall-tables",
          icon: Library,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("captains"),
          url: "/captains",
          icon: UserCog,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("printers"),
          url: "/printers",
          icon: Settings2,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("noteGroups"),
          url: "/note-groups",
          icon: Library,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("noteItems"),
          url: "/note-items",
          icon: Library,
          permissionKey: "restaurantsetting",
        },
        {
          title: t("foodOffers"),
          url: "/food-offers",
          icon: ShoppingBag,
          permissionKey: "restaurantsetting",
        },
      ],
    },

    {
      name: t("pos_section"),
      key: "posSales",
      items: [
        { title: t("pos_orders"), url: "/pos/orders", icon: ShoppingBag, permissionKey: "order" },
        { title: t("pos_dailyReport"), url: "/pos/reports/daily", icon: LayoutDashboard, permissionKey: "report" },
        { title: t("pos_shiftsReport"), url: "/pos/reports/shifts", icon: Clock, permissionKey: "report" },
        { title: t("pos_productsReport"), url: "/pos/reports/products", icon: Beef, permissionKey: "report" },
        { title: t("pos_cashReport"), url: "/pos/reports/cash", icon: Library, permissionKey: "report" },
        { title: t("pos_salesReport"), url: "/pos/reports/sales", icon: CheckCheck, permissionKey: "report" },
      ],
    },

    {
      name: t("Financial Management"),
      key: "financial",
      items: [
        { title: t("expense-categories"), url: "/expense-categories", icon: ShieldCheck },
        { title: t("expense"), url: "/expense", icon: ShieldCheck },
        { title: t("financialAccounts"), url: "/financialAccounts", icon: UserCog },
        { title: t("wallet"), url: "/wallet", icon: UserCog },


      ],
    },
    {
      name: t("DeliveryAccounts"),
      key: "delivery_man_accounts",
      items: [
        { title: t("outfordelivery"), url: "/out-for-delivery-page", icon: ShieldCheck },
        { title: t("assigndeliveryman"), url: "/assign-delivery-man", icon: ShieldCheck },
        { title: t("collectdeliverycash"), url: "/collect-delivery-cash", icon: UserCog },


      ],
    },
    {
      name: t("report"),
      key: "business",
      items: [
        { title: t("myKeeto"), url: "/mykeeto", icon: KeetoIcon, permissionKey: "report" },
        { title: t("invoice"), url: "/invoice", icon: KeetoIcon, permissionKey: "report" },
        { title: t("paymentMethods"), url: "/payment-method-report", icon: KeetoIcon, permissionKey: "report" },
        { title: t("visarepo"), url: "/visa-repo", icon: KeetoIcon, permissionKey: "report" },
        { title: t("deliveryManReport"), url: "/delivery-man-report", icon: KeetoIcon, permissionKey: "report" },
        { title: t("foodReport"), url: "/food-report", icon: KeetoIcon, permissionKey: "report" },
        { title: t("pointsReport"), url: "/points-report", icon: Award, permissionKey: "report" },
        { title: t("appDownloads") || "App Downloads", url: "/app-downloads", icon: Smartphone, permissionKey: "report" }

      ],
    },



    {
      name: t("Setting"),
      key: "management",
      items: [

        { title: t("Permissions"), url: "/permissions", icon: ShieldCheck },
        { title: t("qr"), url: "/qr", icon: ShoppingBag },
        { title: t("policy"), url: "/policy", icon: ShoppingBag },
        { title: t("setting"), url: "/setting", icon: ShoppingBag },
        { title: t("delayOrder"), url: "/delay-order", icon: ShoppingBag },
        { title: t("orderSetting"), url: "/order-setting", icon: ShoppingBag },
        { title: t("social"), url: "/social", icon: ShoppingBag },
        { title: t("taxes"), url: "/taxes", icon: ShoppingBag },
        { title: t("helpVideo"), url: "/videos", icon: ShoppingBag },

      ],
    },

  ];
};


// التعديل هنا لتجنب الخطأ عند استدعاء modules في أماكن غير الـ Component
export const modules = getModules((key) => key, { statusCounts: {} });