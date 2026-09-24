package com.objet.jewelry.order;

import java.util.Locale;

public final class OrderLookupKeys {

    private OrderLookupKeys() {
    }

    public static String nameKey(String value) {
        if (value == null) {
            return "";
        }
        return value.replaceAll("\\s+", "").toLowerCase(Locale.ROOT);
    }

    public static String phoneKey(String value) {
        if (value == null) {
            return "";
        }
        return value.replaceAll("\\D+", "");
    }

    public static boolean nameMatches(OrderEntity order, String name) {
        String key = nameKey(name);
        if (key.isEmpty()) {
            return false;
        }
        return key.equals(nameKey(order.getCustomerName())) || key.equals(nameKey(order.getShippingName()));
    }

    public static boolean phoneMatches(OrderEntity order, String phone) {
        String key = phoneKey(phone);
        if (key.length() < 8) {
            return false;
        }
        return key.equals(phoneKey(order.getCustomerPhone())) || key.equals(phoneKey(order.getShippingPhone()));
    }
}
