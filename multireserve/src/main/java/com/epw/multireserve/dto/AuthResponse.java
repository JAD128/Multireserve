package com.epw.multireserve.dto;

public class AuthResponse {

    private String token;
    private String fullName;
    private String email;
    private String role;
    private Long businessId;

    public AuthResponse() {
    }

    public AuthResponse(
            String token,
            String fullName,
            String email,
            String role,
            Long businessId) {

        this.token = token;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.businessId = businessId;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Long getBusinessId() {
        return businessId;
    }

    public void setBusinessId(Long businessId) {
        this.businessId = businessId;
    }
}