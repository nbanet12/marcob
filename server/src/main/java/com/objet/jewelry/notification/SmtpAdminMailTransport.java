package com.objet.jewelry.notification;

import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Properties;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Component
public class SmtpAdminMailTransport implements AdminMailTransport {

    private final AdminMailProperties properties;

    public SmtpAdminMailTransport(AdminMailProperties properties) {
        this.properties = properties;
    }

    @Override
    public void send(String from, List<String> to, String replyTo, OrderMailTemplates.Rendered mail) {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost(properties.host());
        sender.setPort(properties.port());
        sender.setUsername(properties.account());
        sender.setPassword(properties.appPassword());
        sender.setDefaultEncoding(StandardCharsets.UTF_8.name());
        Properties javaMail = sender.getJavaMailProperties();
        javaMail.put("mail.transport.protocol", "smtp");
        javaMail.put("mail.smtp.auth", "true");
        javaMail.put("mail.smtp.starttls.enable", "true");
        javaMail.put("mail.smtp.starttls.required", "true");
        javaMail.put("mail.smtp.ssl.trust", properties.host());
        javaMail.put("mail.smtp.connectiontimeout", "8000");
        javaMail.put("mail.smtp.timeout", "8000");
        javaMail.put("mail.smtp.writetimeout", "8000");
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
            helper.setFrom(new InternetAddress(from, "Marcob 알림", StandardCharsets.UTF_8.name()));
            helper.setTo(to.toArray(String[]::new));
            if (replyTo != null && replyTo.contains("@")) {
                helper.setReplyTo(replyTo);
            }
            helper.setSubject(mail.subject());
            helper.setText(mail.text(), mail.html());
            sender.send(message);
        } catch (Exception ex) {
            throw new IllegalStateException("관리자 메일 발송에 실패했습니다.", ex);
        }
    }
}
