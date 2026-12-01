package com.example.SportFlow.ia;

import dev.langchain4j.model.chat.ChatModel;
import dev.langchain4j.model.googleai.GoogleAiGeminiChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Duration;

@Configuration
public class IAConfig {

    @Bean(name = "chatModel")
    @ConditionalOnExpression("!'${sportflow.ia.api-key:}'.isBlank()")
    public ChatModel chatModel(
            @Value("${sportflow.ia.api-key}") String apiKey,
            @Value("${sportflow.ia.modelo}") String modelo,
            @Value("${sportflow.ia.temperatura:0.2}") Double temperatura,
            @Value("${sportflow.ia.timeout-segundos:60}") long timeoutSegundos,
            @Value("${sportflow.ia.log-requisicoes:false}") boolean logRequisicoes) {
        return gemini(apiKey, modelo, temperatura, timeoutSegundos, logRequisicoes);
    }

    @Bean(name = "chatModelReserva")
    @ConditionalOnExpression("!'${sportflow.ia.api-key:}'.isBlank() and !'${sportflow.ia.modelo-reserva:}'.isBlank()")
    public ChatModel chatModelReserva(
            @Value("${sportflow.ia.api-key}") String apiKey,
            @Value("${sportflow.ia.modelo-reserva}") String modelo,
            @Value("${sportflow.ia.temperatura:0.2}") Double temperatura,
            @Value("${sportflow.ia.timeout-segundos:60}") long timeoutSegundos,
            @Value("${sportflow.ia.log-requisicoes:false}") boolean logRequisicoes) {
        return gemini(apiKey, modelo, temperatura, timeoutSegundos, logRequisicoes);
    }

    private static ChatModel gemini(String apiKey, String modelo, Double temperatura,
                                    long timeoutSegundos, boolean logRequisicoes) {
        return GoogleAiGeminiChatModel.builder()
                .apiKey(apiKey)
                .modelName(modelo)
                .temperature(temperatura)
                .timeout(Duration.ofSeconds(timeoutSegundos))
                .maxRetries(0)
                .returnThinking(true)
                .sendThinking(true)
                .logRequestsAndResponses(logRequisicoes)
                .build();
    }
}
