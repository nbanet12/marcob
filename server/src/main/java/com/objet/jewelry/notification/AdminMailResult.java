package com.objet.jewelry.notification;

public record AdminMailResult(String kind, String label, boolean sent, String to, String detail) {
}
