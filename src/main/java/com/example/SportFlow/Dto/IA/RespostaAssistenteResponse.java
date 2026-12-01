package com.example.SportFlow.Dto.IA;

import java.util.List;

public record RespostaAssistenteResponse(String mensagem, List<SugestaoReservaResponse> sugestoes) {}
