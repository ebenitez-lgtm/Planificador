package com.planificador.service;

import com.planificador.model.Transaction;
import com.planificador.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class FinanceService {

    private final TransactionRepository transactionRepository;

    public FinanceService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public List<Transaction> findAll() {
        return transactionRepository.findByOrderByDateDesc();
    }

    public List<Transaction> findByMonth(int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return transactionRepository.findByDateBetweenOrderByDateDesc(start, end);
    }

    public Transaction findById(Long id) {
        return transactionRepository.findById(id).orElse(null);
    }

    public Transaction create(String type, BigDecimal amount, String category, String description, LocalDate date) {
        Transaction t = new Transaction();
        t.setType(type != null ? type : "GASTO");
        t.setAmount(amount != null ? amount : BigDecimal.ZERO);
        t.setCategory(category != null ? category : "");
        t.setDescription(description != null ? description : "");
        t.setDate(date != null ? date : LocalDate.now());
        return transactionRepository.save(t);
    }

    public Transaction update(Long id, String type, BigDecimal amount, String category, String description, LocalDate date) {
        Transaction t = transactionRepository.findById(id).orElse(null);
        if (t == null) return null;
        if (type != null) t.setType(type);
        if (amount != null) t.setAmount(amount);
        if (category != null) t.setCategory(category);
        if (description != null) t.setDescription(description);
        if (date != null) t.setDate(date);
        return transactionRepository.save(t);
    }

    public boolean delete(Long id) {
        if (!transactionRepository.existsById(id)) return false;
        transactionRepository.deleteById(id);
        return true;
    }

    public Map<String, BigDecimal> getSummary(int year, int month) {
        List<Transaction> list = findByMonth(year, month);
        BigDecimal ingresos = list.stream()
            .filter(t -> "INGRESO".equalsIgnoreCase(t.getType()))
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal gastos = list.stream()
            .filter(t -> "GASTO".equalsIgnoreCase(t.getType()))
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        return Map.of(
            "totalIngresos", ingresos,
            "totalGastos", gastos,
            "balance", ingresos.subtract(gastos)
        );
    }
}
