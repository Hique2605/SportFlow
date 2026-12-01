package com.example.SportFlow.config;

import com.example.SportFlow.Enum.Perfil;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.example.SportFlow.Entity.Funcionario;
import com.example.SportFlow.Repository.FuncionarioRepository;

import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
public class UsuarioLogado {

    private final FuncionarioRepository funcionarioRepository;

    public UsuarioLogado(FuncionarioRepository funcionarioRepository) {
        this.funcionarioRepository = funcionarioRepository;
    }

    public JWTUserData dados() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof JWTUserData dados) {
            return dados;
        }
        throw new AccessDeniedException("Usuário não autenticado");
    }

    public UUID id() {
        return dados().userId();
    }

    public boolean isAdmin() {
        return dados().perfil() == Perfil.ADMIN;
    }

    public void verificarDonoOuAdmin(UUID donoId) {
        if (!isAdmin() && !id().equals(donoId)) {
            throw new AccessDeniedException("Você não tem permissão para acessar este recurso");
        }
    }

    public Set<UUID> estabelecimentosGerenciados() {
        return funcionarioRepository.findByUsuarioIdAndAtivoTrue(id()).stream()
                .map(Funcionario::getEstabelecimentoId)
                .collect(Collectors.toSet());
    }

    public boolean podeGerenciar(UUID estabelecimentoId) {
        return isAdmin()
                || (estabelecimentoId != null
                    && funcionarioRepository.existsByUsuarioIdAndEstabelecimentoIdAndAtivoTrue(id(), estabelecimentoId));
    }

    public void verificarGestor(UUID estabelecimentoId) {
        if (!podeGerenciar(estabelecimentoId)) {
            throw new AccessDeniedException("Você não gerencia este estabelecimento");
        }
    }

    public void verificarDonoOuGestor(UUID donoId, UUID estabelecimentoId) {
        if (!id().equals(donoId) && !podeGerenciar(estabelecimentoId)) {
            throw new AccessDeniedException("Você não tem permissão para acessar este recurso");
        }
    }
}
