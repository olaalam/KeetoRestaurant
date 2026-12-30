import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./components/Login";
// import Dashboard from "./pages/Dashboard";
import NotFound from "./Pages/NotFound";
import Home from "./Pages/Home";
import AdminAdd from "./Pages/Admins/AdminAdd";
import Admin from "./Pages/Admins/Admin";
import Layout from "./components/Layout";
import Country from "./Pages/Country/Country";
import CountryAdd from "./Pages/Country/CountryAdd";
import City from "./Pages/City/City";
import CityAdd from "./Pages/City/CityAdd";
import CategoryAdd from "./Pages/Category/CategoryAdd";
import Category from "./Pages/Category/Category";
import SubCategoryAdd from "./Pages/SubCategory/SubCategoryAdd";
import SubCategory from "./Pages/SubCategory/SubCategory";
import Branches from "./Pages/Branches/Branches";
import BranchesAdd from "./Pages/Branches/BranchesAdd";
import Addons from "./Pages/Addons/Addons";
import AddonsAdd from "./Pages/Addons/AddonsAdd";
import AddonsCat from "./Pages/AddonsCat/AddonsCat";
import AddonsCatAdd from "./Pages/AddonsCat/AddonsCatAdd";
import DeliveryZone from "./Pages/DeliveryZone/DeliveryZone";
import DeliveryZoneAdd from "./Pages/DeliveryZone/DeliveryZoneAdd";
import Food from "./Pages/Food/Food";
import FoodAdd from "./Pages/Food/FoodAdd";
import Setting from "./Pages/Branches/Setting";
import SettingAdd from "./Pages/Branches/SettingAdd";
import Cuisine from "./Pages/Cuisine/Cuisine";
import CuisineAdd from "./Pages/Cuisine/CuisineAdd";
import BrancheMenu from "./Pages/BrancheMenu/BrancheMenu";
import BrancheMenuAdd from "./Pages/BrancheMenu/BrancheMenuAdd";
import Permission from "./Pages/Permission/Permission";
import PermissionAdd from "./Pages/Permission/PermissionAdd";
import PaymentMetod from "./Pages/PaymentMetod/PaymentMetod";
import PaymentMetodAdd from "./Pages/PaymentMetod/PaymentMetodAdd";
import Transaction from "./Pages/Transaction/Transaction";
import Order from "./Pages/Order/Order";
import WalletR from "./Pages/Branches/WalletR";
import IngredientCategory from "./Pages/IngredientCategory/IngredientCategory";
import IngredientCategoryAdd from "./Pages/IngredientCategory/IngredientCategoryAdd";
import Ingredients from "./Pages/Ingredients/Ingredients";
import IngredientsAdd from "./Pages/Ingredients/IngredientsAdd";
import IngredientsFoods from "./Pages/IngredientCategory/IngredientsFoods";
import OrderDetails from "./Pages/Order/OrderDetails";
import OrdersList from "./Pages/Order/OrdersList";
import Mykeeto from "./Pages/Mykeeto/mykeeto";
import PublicRoute from "./components/PublicRoute";
import QR from "./Pages/QR/QR";
import QRAdd from "./Pages/QR/QRAdd";
import Image from "./Pages/Image/Image";
import ImageAdd from "./Pages/Image/ImageAdd";
import Social from "./Pages/Social/Social";
import SocialAdd from "./Pages/Social/SocialAdd";
import Invoice from "./Pages/Invoice/Invoice";
import Profile from "./Pages/Profile/Profile";
import Discount from "./Pages/Discount/Discount";
import DiscountAdd from "./Pages/Discount/DiscountAdd";
import Coupon from "./Pages/Coupon/Coupon";
import CouponAdd from "./Pages/Coupon/CouponAdd";
import Rating from "./Pages/Rating/Rating";
import Popup from "./Pages/Popup/Popup";
import PopupAdd from "./Pages/Popup/PopupAdd";
import Slider from "./Pages/Slider/Slider";
import SliderAdd from "./Pages/Slider/SliderAdd";
import SettingPage from "./Pages/Setting/Setting";
import SettingPageAdd from "./Pages/Setting/SettingAdd";
import Policy from "./Pages/Policy/Policy";
import PolicyAdd from "./Pages/Policy/PolicyAdd";
import Dashboard from "./Pages/Dashboard";
import ExpenseCategories from "./Pages/ExpenseCategories/expense-categories";
import ExpenseCategoriesAdd from "./Pages/ExpenseCategories/expense-categoriesAdd";
import Expense from "./Pages/Expense/expense";
import ExpenseAdd from "./Pages/Expense/expenseAdd";
import Cashiers from "./Pages/Cashier/Cashier";
import CashierAdd from "./Pages/Cashier/CashierAdd";
import FinancialAccount from "./Pages/FinancialAccounts/FinancialAccount";
import FinancialAccountAdd from "./Pages/FinancialAccounts/FinancialAccountAdd";
import Points from "./Pages/Points/Points";
import PointsAdd from "./Pages/Points/PointsAdd";
import DeliveryMan from "./Pages/DeliveryMan/DeliveryMan";
import DeliveryManAdd from "./Pages/DeliveryMan/DeliveryManAdd";
import OutOfStockIngredients from "./Pages/OutOfStockList/OutOfStockList";
import Users from "./Pages/Users/Users";
import UsersAdd from "./Pages/Users/UsersAdd";
import UserDetails from "./Pages/Users/UserDetails";
import ZoneMap from "./Pages/ZoneMap/ZoneMap";
import Upselling from "./Pages/Upselling/Upselling";
import UpsellingAdd from "./Pages/Upselling/UpsellingAdd";
import BlockedUsers from "./Pages/BlockedUsers/BlockedUsers";
import FreeDelivery from "./Pages/FreeDelivery/FreeDelivery";
import FreeDeliveryAdd from "./Pages/FreeDelivery/FreeDeliveryAdd";
import PricingProduct from "./Pages/PricingProduct/PricingProduct";
import RedeemPoints from "./Pages/RedeemPoints/RedeemPoints";
import OrderDelayAdd from "./Pages/OrderDelay/OrderDelayAdd";
import OrderDelay from "./Pages/OrderDelay/OrderDelay";
import PaymentMethodRepo from "./Pages/PaymentMethodRepo/PaymentMethodRepo";
import Bundles from "./Pages/Bundles/Bundles";
import BundlesAdd from "./Pages/Bundles/BundlesAdd";
import OutForDelivery from "./Pages/DeliveryAccount/OutForDelivery";
import AssignDeliveryMan from "./Pages/DeliveryAccount/AssignDeliveryMan";
import CollectDeliveryCash from "./Pages/DeliveryAccount/CollectDeliveryCash";
import VisaRepo from "./Pages/VisaRepo/VisaRepo";
import WalletTransactions from "./Pages/Wallet/WalletTransactions";
import WalletPage from "./Pages/Wallet/WalletPage";
import FirstOrderDiscountAdd from "./Pages/FirstOrderDiscounts/FirstOrderDiscountsAdd";
import FirstOrderDiscounts from "./Pages/FirstOrderDiscounts/FirstOrderDiscounts";
import DeliveryManReport from "./Pages/DeliveryManReport/DeliveryManReport";
import FoodReportPage from "./Pages/FoodReport/FoodReport";
import PointsReport from "./Pages/PointsReport/PointsReport";
import Videos from "./Pages/Videos/Videos";
import VideoDetails from "./Pages/Videos/VideoDetails";
import PushNotification from "./Pages/PushNotification/PushNotification";
import PushNotificationAdd from "./Pages/PushNotification/PushNotificationAdd";
import OrderSetting from "./Pages/OrderSetting/OrderSetting";
import OrderSettingAdd from "./Pages/OrderSetting/OrderSettingAdd";
import WeightRequest from "./Pages/WeightRequest/WeightRequest";
import WeightRequestAdd from "./Pages/WeightRequest/WeightRequestAdd";
import Notifications from "./Pages/Notifications/Notifications";
import Taxes from "./Pages/Taxes/Taxes";
import TaxesAdd from "./Pages/Taxes/TaxesAdd";
import AppDownloads from "./Pages/AppDownloads/AppDownloads";
import CashierMen from "./Pages/PosAdmin/CashierMen/CashierMen";
import CashierMenAdd from "./Pages/PosAdmin/CashierMen/CashierMenAdd";
import Shifts from "./Pages/PosAdmin/Shifts/Shifts";
import ShiftsAdd from "./Pages/PosAdmin/Shifts/ShiftsAdd";
import Platforms from "./Pages/PosAdmin/Platforms/Platforms";
import PlatformsAdd from "./Pages/PosAdmin/Platforms/PlatformsAdd";
import Halls from "./Pages/PosAdmin/Halls/Halls";
import HallsAdd from "./Pages/PosAdmin/Halls/HallsAdd";
import HallTables from "./Pages/PosAdmin/HallTables/HallTables";
import HallTablesAdd from "./Pages/PosAdmin/HallTables/HallTablesAdd";
import Captains from "./Pages/PosAdmin/Captains/Captains";
import CaptainsAdd from "./Pages/PosAdmin/Captains/CaptainsAdd";
import Printers from "./Pages/PosAdmin/Printers/Printers";
import PrintersAdd from "./Pages/PosAdmin/Printers/PrintersAdd";
import NoteGroups from "./Pages/PosAdmin/NoteGroups/NoteGroups";
import NoteGroupsAdd from "./Pages/PosAdmin/NoteGroups/NoteGroupsAdd";
import NoteItems from "./Pages/PosAdmin/NoteItems/NoteItems";
import NoteItemsAdd from "./Pages/PosAdmin/NoteItems/NoteItemsAdd";
import FoodOffers from "./Pages/PosAdmin/FoodOffers/FoodOffers";
import FoodOffersAdd from "./Pages/PosAdmin/FoodOffers/FoodOffersAdd";
import Modules from "./Pages/PosAdmin/Modules/Modules";
import PosOrders from "./Pages/PosSales/PosOrders";
import PosOrderDetails from "./Pages/PosSales/PosOrderDetails";
import DailyReport from "./Pages/PosSales/DailyReport";
import ShiftsReport from "./Pages/PosSales/ShiftsReport";
import ProductsReport from "./Pages/PosSales/ProductsReport";
import CashReport from "./Pages/PosSales/CashReport";
import PosSalesReport from "./Pages/PosSales/PosSalesReport";


const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <PublicRoute>
        <Login />
      </PublicRoute>
    )
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <Layout /> {/* استخدمي Layout هنا بدلاً من Home لتنظيم الصفحة */}
      </ProtectedRoute>
    ),
    children: [
      {
        index: true, // ليعرض صفحة Home عند الدخول على "/" مباشرة
        element: <Home />,
      },
      {
        path: "/dashboard",
        element: <Dashboard />
      },
      {
        path: "wallet-transactions",
        element: <WalletTransactions />
      },
      {
        path: "wallet",
        element: <WalletPage />
      },

      {
        path: "admins",
        element: <Admin />,
      },
      {
        path: "admins/add",
        element: <AdminAdd />,
      },
      {
        path: "admins/edit/:id",
        element: <AdminAdd />,
      },
      {
        path: "countries",
        element: <Country />,
      },
      {
        path: "countries/add",
        element: <CountryAdd />,
      },
      {
        path: "countries/edit/:id",
        element: <CountryAdd />,
      },
      {
        path: "cities",
        element: <City />,
      },
      {
        path: "cities/add",
        element: <CityAdd />,
      },
      {
        path: "cities/edit/:id",
        element: <CityAdd />,
      },
      {
        path: "categories",
        element: <Category />,
      },
      {
        path: "categories/add",
        element: <CategoryAdd />,
      },
      {
        path: "categories/edit/:id",
        element: <CategoryAdd />,
      },
      {
        path: "sub-categories",
        element: <SubCategory />,
      },
      {
        path: "sub-categories/add",
        element: <SubCategoryAdd />,
      },
      {
        path: "sub-categories/edit/:id",
        element: <SubCategoryAdd />,
      },
      {
        path: "branches",
        element: <Branches />,
      },
      {
        path: "branches/add",
        element: <BranchesAdd />,
      },
      {
        path: "branches/edit/:id",
        element: <BranchesAdd />,
      },
      {
        path: "branches/setting/:id",
        element: <Setting />,
      },
      {
        path: "branches/setting/edit/:id",
        element: <SettingAdd />,
      },
      {
        path: "addons",
        element: <Addons />,
      },
      {
        path: "addons/add",
        element: <AddonsAdd />,
      },
      {
        path: "addons/edit/:id",
        element: <AddonsAdd />,
      },
      {
        path: "addons-categories",
        element: <AddonsCat />,
      },
      {
        path: "addons-categories/add",
        element: <AddonsCatAdd />,
      },
      {
        path: "addons-categories/edit/:id",
        element: <AddonsCatAdd />,
      },
      {
        path: "mykeeto",
        element: <Mykeeto />,
      },
      {
        path: "delivery-zones",
        element: <DeliveryZone />,
      },
      {
        path: "delivery-zones/add",
        element: <DeliveryZoneAdd />,
      },
      {
        path: "delivery-zones/edit/:id",
        element: <DeliveryZoneAdd />,
      },
      {
        path: "foods",
        element: <Food />,
      },
      {
        path: "foods/add",
        element: <FoodAdd />,
      },
      {
        path: "foods/edit/:id",
        element: <FoodAdd />,
      },
      {
        path: "cuisines",
        element: <Cuisine />,
      },
      {
        path: "cuisines/add",
        element: <CuisineAdd />,
      },
      {
        path: "cuisines/edit/:id",
        element: <CuisineAdd />,
      },
      {
        path: "branches/branch_menu/:restaurantId",
        element: <BrancheMenu />,
      },
      {
        path: "branches/branch_menu/add",
        element: <BrancheMenuAdd />,
      },
      {
        path: "branches/branch_menu/edit/:id",
        element: <BrancheMenuAdd />,
      },
      {
        path: "permissions",
        element: <Permission />,
      },
      {
        path: "permissions/add",
        element: <PermissionAdd />,
      },
      {
        path: "permissions/edit/:id",
        element: <PermissionAdd />,
      },
      {
        path: "payment-methods",
        element: <PaymentMetod />,
      },
      {
        path: "payment-methods/add",
        element: <PaymentMetodAdd />,
      },
      {
        path: "payment-methods/edit/:id",
        element: <PaymentMetodAdd />,
      },
      {
        path: "branches/transaction/:restaurantId",
        element: <Transaction />,
      },
      {
        path: "pos/orders",
        element: <PosOrders />,
      },
      {
        path: "pos/orders/:id",
        element: <PosOrderDetails />,
      },
      {
        path: "pos/reports/daily",
        element: <DailyReport />,
      },
      {
        path: "pos/reports/shifts",
        element: <ShiftsReport />,
      },
      {
        path: "pos/reports/products",
        element: <ProductsReport />,
      },
      {
        path: "pos/reports/cash",
        element: <CashReport />,
      },
      {
        path: "pos/reports/sales",
        element: <PosSalesReport />,
      },
      {
        path: "orders",
        element: <Order />,
      },
      {
        path: "orders/details/:orderId",
        element: <OrderDetails />,
      },
      {
        path: "orders/pending",
        element: <OrdersList status="pending" />,
      },
      {
        path: "orders/accepted",
        element: <OrdersList status="accepted" />,
      },
      {
        path: "orders/preparing",
        element: <OrdersList status="preparing" />,
      },
      {
        path: "orders/delivered",
        element: <OrdersList status="delivered" />,
      },
      {
        path: "orders/out-for-delivery",
        // ملحوظة: اتأكد إن الـ API بياخدها "out-for-delivery" بالشرطة ولا "out_delivery" وعدلها في الـ status على أساسه
        element: <OrdersList status="out-for-delivery" />,
      },
      {
        path: "orders/cancelled",
        element: <OrdersList status="cancelled" />,
      },
      {
        path: "orders/rejected",
        element: <OrdersList status="rejected" />,
      },
      {
        path: "orders/refund", // تم تعديل الإسبيلنج من refuned لـ refund
        element: <OrdersList status="refund" />,
      },

      {
        path: "branches/wallet/:restaurantId",
        element: <WalletR />,
      },
      {
        path: "ingredient-category",
        element: <IngredientCategory />,
      },
      {
        path: "ingredient-category/add",
        element: <IngredientCategoryAdd />,
      },
      {
        path: "ingredient-category/edit/:id",
        element: <IngredientCategoryAdd />,
      },
      {
        path: "ingredients",
        element: <Ingredients />,
      },
      {
        path: "ingredients/add",
        element: <IngredientsAdd />,
      },
      {
        path: "ingredients/edit/:id",
        element: <IngredientsAdd />,
      },
      {
        path: "ingredients/food/:categoryId",
        element: <IngredientsFoods />,
      },
      {
        path: "qr",
        element: <QR />,
      },
      {
        path: "qr/add",
        element: <QRAdd />,
      },
      {
        path: "qr/edit/:id",
        element: <QRAdd />,
      },
      {
        path: "image",
        element: <Image />,
      },
      {
        path: "image/add",
        element: <ImageAdd />,
      },
      {
        path: "image/edit/:id",
        element: <ImageAdd />,
      },
      {
        path: "social",
        element: <Social />,
      },
      {
        path: "social/add",
        element: <SocialAdd />,
      },
      {
        path: "social/edit/:id",
        element: <SocialAdd />,
      },
      {
        path: "invoice",
        element: <Invoice />,
      },
      {
        path: "profile",
        element: <Profile />,
      },
      {
        path: "discount",
        element: <Discount />,
      },
      {
        path: "discount/add",
        element: <DiscountAdd />,
      },
      {
        path: "discount/edit/:id",
        element: <DiscountAdd />,
      },
      {
        path: "coupon",
        element: <Coupon />,
      },
      {
        path: "coupon/add",
        element: <CouponAdd />,
      },
      {
        path: "coupon/edit/:id",
        element: <CouponAdd />,
      },
      {
        path: "rating",
        element: <Rating />,
      },
      {
        path: "popup",
        element: <Popup />,
      },
      {
        path: "popup/add",
        element: <PopupAdd />,
      },
      {
        path: "popup/edit/:id",
        element: <PopupAdd />,
      },
      {
        path: "slider",
        element: <Slider />,
      },
      {
        path: "slider/add",
        element: <SliderAdd />,
      },
      {
        path: "slider/edit/:id",
        element: <SliderAdd />,
      },
      {
        path: "setting",
        element: <SettingPage />,
      },
      {
        path: "setting/edit/:id",
        element: <SettingPageAdd />,
      },
      {
        path: "policy",
        element: <Policy />,
      },
      {
        path: "policy/add",
        element: <PolicyAdd />,
      },
      {
        path: "policy/edit/:id",
        element: <PolicyAdd />,
      },
      {
        path: "expense-categories",
        element: <ExpenseCategories />
      },
      {
        path: "expense-categories/add",
        element: <ExpenseCategoriesAdd />
      },
      {
        path: "expense-categories/edit/:id",
        element: <ExpenseCategoriesAdd />
      },
      {
        path: "expense",
        element: <Expense />
      },
      {
        path: "expense/add",
        element: <ExpenseAdd />
      },
      {
        path: "expense/edit/:expenseId",
        element: <ExpenseAdd />
      },

      {
        path: "cashiers",
        element: <Cashiers />,
      },
      {
        path: "cashiers/add",
        element: <CashierAdd />,
      },
      {
        path: "cashiers/edit/:id",
        element: <CashierAdd />,
      },
      {
        path: "financialAccounts",
        element: <FinancialAccount />,
      },
      {
        path: "financialAccounts/add",
        element: <FinancialAccountAdd />,
      },
      {
        path: "financialAccounts/edit/:id",
        element: <FinancialAccountAdd />,
      },
      {
        path: "cashier-men",
        element: <CashierMen />,
      },
      {
        path: "cashier-men/add",
        element: <CashierMenAdd />,
      },
      {
        path: "cashier-men/edit/:id",
        element: <CashierMenAdd />,
      },
      {
        path: "shifts",
        element: <Shifts />,
      },
      {
        path: "shifts/add",
        element: <ShiftsAdd />,
      },
      {
        path: "shifts/edit/:id",
        element: <ShiftsAdd />,
      },
      {
        path: "platforms",
        element: <Platforms />,
      },
      {
        path: "platforms/add",
        element: <PlatformsAdd />,
      },
      {
        path: "platforms/edit/:id",
        element: <PlatformsAdd />,
      },
      {
        path: "halls",
        element: <Halls />,
      },
      {
        path: "halls/add",
        element: <HallsAdd />,
      },
      {
        path: "halls/edit/:id",
        element: <HallsAdd />,
      },
      {
        path: "hall-tables",
        element: <HallTables />,
      },
      {
        path: "hall-tables/add",
        element: <HallTablesAdd />,
      },
      {
        path: "hall-tables/edit/:id",
        element: <HallTablesAdd />,
      },
      {
        path: "captains",
        element: <Captains />,
      },
      {
        path: "captains/add",
        element: <CaptainsAdd />,
      },
      {
        path: "captains/edit/:id",
        element: <CaptainsAdd />,
      },
      {
        path: "printers",
        element: <Printers />,
      },
      {
        path: "printers/add",
        element: <PrintersAdd />,
      },
      {
        path: "printers/edit/:id",
        element: <PrintersAdd />,
      },
      {
        path: "note-groups",
        element: <NoteGroups />,
      },
      {
        path: "note-groups/add",
        element: <NoteGroupsAdd />,
      },
      {
        path: "note-groups/edit/:id",
        element: <NoteGroupsAdd />,
      },
      {
        path: "note-items",
        element: <NoteItems />,
      },
      {
        path: "note-items/add",
        element: <NoteItemsAdd />,
      },
      {
        path: "note-items/edit/:id",
        element: <NoteItemsAdd />,
      },
      {
        path: "food-offers",
        element: <FoodOffers />,
      },
      {
        path: "food-offers/add",
        element: <FoodOffersAdd />,
      },
      {
        path: "food-offers/edit/:id",
        element: <FoodOffersAdd />,
      },
      {
        path: "points",
        element: <Points />
      },
      {
        path: "points/add",
        element: <PointsAdd />
      },
      {
        path: "points/edit/:pointId",
        element: <PointsAdd />
      },
      {
        path: "delivery-man",
        element: <DeliveryMan />
      },
      {
        path: "delivery-man/add",
        element: <DeliveryManAdd />
      },
      {
        path: "delivery-man/edit/:id",
        element: <DeliveryManAdd />

      },
      {
        path: "out-of-stock",
        element: <OutOfStockIngredients />
      },
      {
        path: "users",
        element: <Users />
      },
      {
        path: "users/edit/:id",
        element: <UsersAdd />

      },
      {
        path: "users/:id",
        element: <UserDetails />

      },
      {
        path: "zone-map",
        element: <ZoneMap />
      },
      {
        path: "upselling",
        element: <Upselling />
      },
      {
        path: "upselling/add",
        element: <UpsellingAdd />
      },
      {
        path: "blocked-users",
        element: <BlockedUsers />
      },
      {
        path: "free-delivery",
        element: <FreeDelivery />
      },
      {
        path: "free-delivery/add",
        element: <FreeDeliveryAdd />
      },
      {
        path: "free-delivery/edit/:id",
        element: <FreeDeliveryAdd />
      },
      {
        path: "pricing-product",
        element: <PricingProduct />
      },
      {
        path: "redeem-points",
        element: <RedeemPoints />
      },
      {
        path: "delay-order",
        element: <OrderDelay />
      },
      {
        path: "delay-order/add",
        element: <OrderDelayAdd />
      },
      {
        path: "delay-order/edit/:id",
        element: <OrderDelayAdd />

      },
      {
        path: "payment-method-report",
        element: <PaymentMethodRepo />
      },
      {
        path: "bundle",
        element: <Bundles />
      },
      {
        path: "bundle/add",
        element: <BundlesAdd />
      },
      {
        path: "bundle/edit/:id",
        element: <BundlesAdd />
      },
      {
        path: "out-for-delivery-page",
        element: <OutForDelivery />
      },
      {
        path: "assign-delivery-man",
        element: <AssignDeliveryMan />
      },
      {
        path: "collect-delivery-cash",
        element: <CollectDeliveryCash />
      },
      {
        path: "visa-repo",
        element: <VisaRepo />
      },
      {
        path: "first-order-discounts",
        element: <FirstOrderDiscounts />
      },
      {
        path: "first-order-discounts/add",
        element: <FirstOrderDiscountAdd />
      },
      {
        path: "first-order-discounts/edit/:id",
        element: <FirstOrderDiscountAdd />
      },
      {
        path: "delivery-man-report",
        element: <DeliveryManReport />
      },
      {
        path: "food-report",
        element: <FoodReportPage />
      },
      {
        path: "points-report",
        element: <PointsReport />
      },
      {
        path: "app-downloads",
        element: <AppDownloads />
      },
      {
        path: "videos",
        element: <Videos />
      },
      {
        path: "/videos/:id",
        element: <VideoDetails />
      },
      {
        path: "push-notification",
        element: <PushNotification />
      },
      {
        path: "push-notification/add",
        element: <PushNotificationAdd />
      },
      {
        path: "push-notification/edit/:id",
        element: <PushNotificationAdd />
      },
      {
        path: "order-setting",
        element: <OrderSetting />,
      },
      {
        path: "order-setting/edit/:id",
        element: <OrderSettingAdd />,
      },
      {
        path: "weight-requests",
        element: <WeightRequest />,
      },
      {
        path: "weight-requests/edit/:id",
        element: <WeightRequestAdd />,
      },
      {
        path: "notifications",
        element: <Notifications />,
      },
      {
        path: "taxes",
        element: <Taxes />
      },
      {
        path: "taxes/add",
        element: <TaxesAdd />
      },
      {
        path: "taxes/edit/:id",
        element: <TaxesAdd />
      },
      {
        path: "modules",
        element: <Modules />,
      },
      {
        path:"halls",
        element:<Halls />
      },
            {
        path:"halls/edit/:id",
        element:<HallsAdd />
      },
            {
        path:"halls/add",
        element:<HallsAdd />
      },








    ],
  },


  {
    path: "*",
    element: <NotFound />,
  },
]);
export default router;