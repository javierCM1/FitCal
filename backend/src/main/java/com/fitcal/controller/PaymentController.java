package com.fitcal.controller;

import com.fitcal.dto.AuthDtos.UserProfileDto;
import com.fitcal.dto.PaymentDtos.CheckoutPreferenceResponse;
import com.fitcal.dto.PaymentDtos.ConfirmPaymentRequest;
import com.fitcal.service.PaymentService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/premium/preference")
    public CheckoutPreferenceResponse createPreference() {
        return paymentService.createPremiumPreference();
    }

    @PostMapping("/premium/confirm")
    public UserProfileDto confirmPayment(Authentication auth, @RequestBody ConfirmPaymentRequest req) {
        return paymentService.confirmPayment(auth.getName(), req);
    }
}
