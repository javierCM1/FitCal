package com.fitcal.service;

import com.fitcal.dto.AuthDtos.UserProfileDto;
import com.fitcal.dto.PaymentDtos.CheckoutPreferenceResponse;
import com.fitcal.dto.PaymentDtos.ConfirmPaymentRequest;
import com.mercadopago.MercadoPagoConfig;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.preference.PreferenceBackUrlsRequest;
import com.mercadopago.client.preference.PreferenceClient;
import com.mercadopago.client.preference.PreferenceItemRequest;
import com.mercadopago.client.preference.PreferenceRequest;
import com.mercadopago.resources.payment.Payment;
import com.mercadopago.resources.preference.Preference;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class PaymentService {

    private final String accessToken;
    private final String frontendUrl;
    private final ProfileService profileService;

    public PaymentService(
            @Value("${app.mercadopago.access-token:}") String accessToken,
            @Value("${app.frontend-url:http://localhost:5173}") String frontendUrl,
            ProfileService profileService
    ) {
        this.accessToken = accessToken;
        this.frontendUrl = frontendUrl;
        this.profileService = profileService;
    }

    public CheckoutPreferenceResponse createPremiumPreference() {
        if (accessToken == null || accessToken.isBlank()) {
            return new CheckoutPreferenceResponse(
                    "DEMO-PREF-FITCAL-PREMIUM",
                    null,
                    true,
                    "Modo demo activo (configurá MERCADOPAGO_ACCESS_TOKEN en .env para checkout real)"
            );
        }

        try {
            MercadoPagoConfig.setAccessToken(accessToken);
            PreferenceItemRequest item = PreferenceItemRequest.builder()
                    .title("Suscripción Premium FitCal")
                    .description("Acceso ilimitado a rutinas avanzadas, planes personalizados y estadísticas")
                    .quantity(1)
                    .currencyId("ARS")
                    .unitPrice(new BigDecimal("4990"))
                    .build();

            PreferenceRequest request = PreferenceRequest.builder()
                    .items(List.of(item))
                    .backUrls(PreferenceBackUrlsRequest.builder()
                            .success(frontendUrl + "/premium?status=approved")
                            .failure(frontendUrl + "/premium?status=failure")
                            .pending(frontendUrl + "/premium?status=pending")
                            .build())
                    .autoReturn("approved")
                    .build();

            Preference preference = new PreferenceClient().create(request);
            return new CheckoutPreferenceResponse(
                    preference.getId(),
                    preference.getInitPoint(),
                    false,
                    "Preferencia de Mercado Pago creada correctamente"
            );
        } catch (Exception e) {
            throw new IllegalArgumentException("Error al crear la preferencia de Mercado Pago: " + e.getMessage());
        }
    }

    public UserProfileDto confirmPayment(String email, ConfirmPaymentRequest req) {
        if (req.demoApprove() && (accessToken == null || accessToken.isBlank())) {
            return profileService.setPremium(email, true);
        }

        if (req.paymentId() == null || req.paymentId().isBlank()) {
            throw new IllegalArgumentException("Falta el identificador de pago");
        }

        try {
            MercadoPagoConfig.setAccessToken(accessToken);
            Payment payment = new PaymentClient().get(Long.valueOf(req.paymentId()));
            if ("approved".equalsIgnoreCase(payment.getStatus())) {
                return profileService.setPremium(email, true);
            }
            throw new IllegalArgumentException("El pago aún no fue aprobado (estado: " + payment.getStatus() + ")");
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("No se pudo verificar el pago: " + e.getMessage());
        }
    }
}
