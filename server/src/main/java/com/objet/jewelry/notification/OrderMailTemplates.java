package com.objet.jewelry.notification;

import java.util.ArrayList;
import java.util.List;

public final class OrderMailTemplates {

    public record Rendered(String subject, String text, String html) {
    }

    private OrderMailTemplates() {
    }

    public static Rendered render(OrderMailModel model) {
        String subject = "[Marcob] " + model.kind().label() + " · " + safe(model.orderRef());
        List<Row> rows = rows(model);
        return new Rendered(subject, text(model, rows), html(model, rows));
    }

    private static List<Row> rows(OrderMailModel model) {
        List<Row> rows = new ArrayList<>();
        rows.add(new Row("주문번호", model.orderRef()));
        rows.add(new Row("상태", model.kind().label()));
        rows.add(new Row("주문 시각", model.orderedAt()));
        rows.add(new Row("결제 시각", model.paidAt()));
        rows.add(new Row("결제", join(model.paymentStatus(), model.paymentMethod(), model.totalAmount())));
        rows.add(new Row("고객", model.customerName()));
        rows.add(new Row("고객 이메일", model.customerEmail()));
        rows.add(new Row("고객 전화", model.customerPhone()));
        rows.add(new Row("수령인", model.shippingName()));
        rows.add(new Row("수령 전화", model.shippingPhone()));
        rows.add(new Row("배송지", model.shippingAddress()));
        rows.add(new Row("배송 메모", model.shippingMemo()));
        rows.add(new Row("택배사", model.carrier()));
        rows.add(new Row("운송장", model.trackingNumber()));
        rows.add(new Row("배송 조회", model.trackingUrl()));
        rows.add(new Row("메모", model.note()));
        rows.add(new Row("관리자", model.adminUrl()));
        return rows.stream().filter(row -> present(row.value())).toList();
    }

    private static String text(OrderMailModel model, List<Row> rows) {
        StringBuilder body = new StringBuilder();
        body.append(model.kind().headline()).append("\n\n");
        for (Row row : rows) {
            body.append(row.label()).append(": ").append(row.value().trim()).append('\n');
        }
        body.append("\n상품\n");
        if (model.items().isEmpty()) {
            body.append("- 없음\n");
        } else {
            for (OrderMailModel.Item item : model.items()) {
                body.append("- ").append(item.text()).append('\n');
            }
        }
        return body.toString();
    }

    private static String html(OrderMailModel model, List<Row> rows) {
        StringBuilder body = new StringBuilder();
        body.append("<div style=\"font-family:sans-serif;color:#1a1a1a;line-height:1.5\">");
        body.append("<p style=\"margin:0 0 8px;font-size:13px;letter-spacing:.08em;color:#666\">MARCOB 관리자 알림</p>");
        body.append("<h1 style=\"margin:0 0 8px;font-size:22px;font-weight:500\">")
                .append(esc(model.kind().label()))
                .append("</h1>");
        body.append("<p style=\"margin:0 0 20px\">").append(esc(model.kind().headline())).append("</p>");
        body.append("<table style=\"border-collapse:collapse;width:100%;max-width:640px\">");
        for (Row row : rows) {
            body.append("<tr><th style=\"text-align:left;padding:8px 12px 8px 0;vertical-align:top;white-space:nowrap;color:#666;font-weight:500\">")
                    .append(esc(row.label()))
                    .append("</th><td style=\"padding:8px 0;vertical-align:top\">")
                    .append(cell(row))
                    .append("</td></tr>");
        }
        body.append("</table>");
        body.append("<h2 style=\"margin:24px 0 8px;font-size:16px;font-weight:500\">상품</h2><ul style=\"margin:0;padding-left:18px\">");
        if (model.items().isEmpty()) {
            body.append("<li>없음</li>");
        } else {
            for (OrderMailModel.Item item : model.items()) {
                body.append("<li>").append(esc(item.text())).append("</li>");
            }
        }
        body.append("</ul></div>");
        return body.toString();
    }

    private static String cell(Row row) {
        if ("관리자".equals(row.label()) || "배송 조회".equals(row.label())) {
            return link(row.value());
        }
        return esc(row.value()).replace("\n", "<br>");
    }

    private static String link(String url) {
        String trimmed = url == null ? "" : url.trim();
        if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://")) {
            return esc(trimmed);
        }
        return "<a href=\"" + esc(trimmed) + "\">" + esc(trimmed) + "</a>";
    }

    static String esc(String value) {
        if (value == null) {
            return "";
        }
        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;");
    }

    private static String join(String... parts) {
        StringBuilder joined = new StringBuilder();
        for (String part : parts) {
            if (!present(part)) {
                continue;
            }
            if (!joined.isEmpty()) {
                joined.append(" · ");
            }
            joined.append(part.trim());
        }
        return joined.toString();
    }

    private static boolean present(String value) {
        return value != null && !value.isBlank();
    }

    private static String safe(String value) {
        return present(value) ? value.trim() : "-";
    }

    private record Row(String label, String value) {
    }
}
