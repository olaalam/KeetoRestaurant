const normalizePermissionValue = (value) =>
  String(value || "").trim().toLowerCase().replace(/[\s_-]+/g, "");

export const PERMISSION_MODULES = [
  "restrauntadmins",
  "role_restaurant",
  "restaurantadmin",
  "food",
  "foodingredients",
  "ingredients",
  "ingredientscategory",
  "addon",
  "subcategory",
  "image",
  "foodLocks",
  "recommendedFood",
  "pointsProducts",
  "order",
  "pointsOrders",
  "branches",
  "branchemenu",
  "zone",
  "restaurantZoneDeliveryfees",
  "restaurant QR",
  "basiccampaign",
  "coupon",
  "discount",
  "popup",
  "slider",
  "notification",
  "freeDeliveryOffer",
  "restaurant_wallet",
  "financialAccount",
  "expense",
  "expenseCategory",
  "report",
  "rating",
  "customerRatings",
  "restaurantsetting",
  "policy",
  "city",
  "country",
  "delivery_man",
  "socialmedia",
];

const URL_PERMISSION_KEYS = {
  "/dashboard": "dashboard",
  "/admins": "restaurantadmin",
  "/foods": "food",
  "/addons": "addon",
  "/ingredient-category": "ingredientscategory",
  "/ingredients": "ingredients",
  "/sub-categories": "subcategory",
  "/out-of-stock": "foodLocks",
  "/pricing-product": "pointsProducts",
  "/delivery-zones": "restaurantZoneDeliveryfees",
  "/branches": "branches",
  "/zone-map": "zone",
  "/social": "socialmedia",
  "/discount": "discount",
  "/coupon": "coupon",
  "/free-delivery": "freeDeliveryOffer",
  "/rating": "rating",
  "/popup": "popup",
  "/slider": "slider",
  "/points": "pointsProducts",
  "/image": "image",
  "/order": "order",
  "/orders": "order",
  "/push-notification": "notification",
  "/redeem-points": "pointsOrders",
  "/expense-categories": "expenseCategory",
  "/expense": "expense",
  "/financialAccounts": "financialAccount",
  "/mykeeto": "report",
  "/invoice": "report",
  "/payment-method-report": "report",
  "/points-report": "report",
  "/qr": "restaurant QR",
  "/policy": "policy",
  "/setting": "restaurantsetting",
  "/delivery-man": "delivery_man",
  "/permissions": "role_restaurant",
  "/cashier-men": "restaurantsetting",
  "/shifts": "restaurantsetting",
  "/modules": "restaurantsetting",
  "/platforms": "restaurantsetting",
  "/halls": "restaurantsetting",
  "/hall-tables": "restaurantsetting",
  "/captains": "restaurantsetting",
  "/printers": "restaurantsetting",
  "/note-groups": "restaurantsetting",
  "/note-items": "restaurantsetting",
  "/food-offers": "restaurantsetting",
  "/pos/orders": "order",
  "/pos/reports/daily": "report",
  "/pos/reports/shifts": "report",
  "/pos/reports/products": "report",
  "/pos/reports/cash": "report",
  "/pos/reports/sales": "report",
};

export const getPermissionKey = (item) =>
  item?.permissionKey || URL_PERMISSION_KEYS[item?.url];

const getUserPermissions = (user) =>
  user?.permissions || user?.admin?.permissions || user?.data?.admin?.permissions;

export const hasPermission = (user, module, action = "View") => {
  const permissions = getUserPermissions(user);

  // Non-staff users and old sessions without permissions keep the existing access.
  if (!Array.isArray(permissions) || permissions.length === 0) return true;

  const targetModule = normalizePermissionValue(module);
  const permission = permissions.find(
    (item) => normalizePermissionValue(item?.module) === targetModule,
  );

  const targetAction = normalizePermissionValue(action);
  if (permission && Array.isArray(permission.actions)) {
    return permission.actions.some((item) => {
      const value = typeof item === "string" ? item : item?.action;
      return normalizePermissionValue(value) === targetAction;
    });
  }

  // Some permission responses expose the selected actions as a flat list.
  const isFlatPermissionList = permissions.every(
    (item) => !item?.module && !Array.isArray(item?.actions),
  );
  if (isFlatPermissionList && ["open", "close", "advancedfilter"].includes(targetAction)) {
    return permissions.some(
      (item) => normalizePermissionValue(item?.action) === targetAction,
    );
  }

  return false;
};

export const hasExplicitPermission = (user, module, action) => {
  const permissions = getUserPermissions(user);
  if (!Array.isArray(permissions)) return true;
  if (permissions.length === 0) return true;
  return hasPermission(user, module, action);
};

export const canViewModule = (user, module) =>
  hasPermission(user, module.permissionKey || module.key, "View") ||
  module.items?.some((item) =>
    getPermissionKey(item)
      ? hasPermission(user, getPermissionKey(item), "View")
      : item.subItems?.some((subItem) =>
        getPermissionKey(subItem) && hasPermission(user, getPermissionKey(subItem), "View"),
      ),
  );

export const filterModulesByPermissions = (user, modules) =>
  modules
    .map((module) => ({
      ...module,
      items: module.items
        ?.map((item) => ({
          ...item,
          subItems: item.subItems?.filter((subItem) =>
            !getPermissionKey(subItem) || hasPermission(user, getPermissionKey(subItem), "View"),
          ),
        }))
        .filter((item) =>
          (!getPermissionKey(item) || hasPermission(user, getPermissionKey(item), "View")) &&
          (!item.subItems || item.subItems.length > 0),
        ),
    }))
    .filter((module) => module.items?.length > 0 && canViewModule(user, module));