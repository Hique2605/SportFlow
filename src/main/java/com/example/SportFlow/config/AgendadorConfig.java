package com.example.SportFlow.config;

import com.example.SportFlow.Service.AgendamentoService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;

@Configuration
@EnableScheduling
@RequiredArgsConstructor
@ConditionalOnProperty(name = "sportflow.agendador.ativo", havingValue = "true", matchIfMissing = true)
public class AgendadorConfig {

    private final AgendamentoService agendamentoService;

    @Scheduled(initialDelayString = "${sportflow.agendador.atraso-inicial-ms:30000}",
               fixedDelayString = "${sportflow.agendador.intervalo-ms:300000}")
    public void encerrarReservasPassadas() {
        agendamentoService.encerrarAgendamentosPassados();
    }
}
