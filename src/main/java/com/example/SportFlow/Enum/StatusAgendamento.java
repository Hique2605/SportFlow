package com.example.SportFlow.Enum;

public enum StatusAgendamento {
    PENDENTE,
    CONFIRMADO,
    CANCELADO,
    CONCLUIDO;

    public boolean podeIrPara(StatusAgendamento novo) {
        return switch (this) {
            case PENDENTE -> novo == CONFIRMADO || novo == CANCELADO;
            case CONFIRMADO -> novo == CONCLUIDO || novo == CANCELADO;
            case CANCELADO, CONCLUIDO -> false;
        };
    }

    public boolean isFinal() {
        return this == CANCELADO || this == CONCLUIDO;
    }
}