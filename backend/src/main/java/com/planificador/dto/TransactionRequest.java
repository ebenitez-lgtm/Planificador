package com.planificador.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class TransactionRequest {

    private String type;
    private BigDecimal amount;
    private String category;
    private String description;
    private LocalDate date;

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
}
