package com.fitcal.dto;

public final class PaymentDtos {
    private PaymentDtos() {}

    public record CheckoutPreferenceResponse(
            String preferenceId,
            String initPoint,
            boolean demoMode,
            String message
    ) {}

    public record ConfirmPaymentRequest(
            String paymentId,
            boolean demoApprove
    ) {}
}
