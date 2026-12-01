package com.example.SportFlow.ia;

import dev.langchain4j.service.MemoryId;
import dev.langchain4j.service.SystemMessage;
import dev.langchain4j.service.UserMessage;
import dev.langchain4j.service.V;

import java.util.UUID;

public interface AssistenteReservas {

    @SystemMessage(fromResource = "/prompts/assistente-reservas.st")
    String conversar(@MemoryId UUID usuarioId,
                     @UserMessage String mensagem,
                     @V("nomeUsuario") String nomeUsuario,
                     @V("hoje") String hoje);
}
