async function carregarCatalogo() {
  const [estabelecimentos, quadras, horarios, esportes] = await Promise.all([
    api('/api/estabelecimentos'),
    api('/api/quadras'),
    api('/api/horarios'),
    api('/api/esportes')
  ]);

  const estabelecimento = (id) => estabelecimentos.find(e => e.id === id);
  const quadra          = (id) => quadras.find(q => q.id === id);
  const horario         = (id) => horarios.find(h => h.id === id);
  const esporte         = (id) => esportes.find(s => s.id === id);

  function descrever(horarioId) {
    const h = horario(horarioId);
    const q = h ? quadra(h.quadraId) : null;
    const e = q ? estabelecimento(q.estabelecimentoId) : null;
    const s = h ? esporte(h.esporteId) : null;
    return {
      horario: h, quadra: q, estabelecimento: e, esporte: s,
      nomeQuadra: q ? q.nome : 'Quadra removida',
      nomeEstabelecimento: e ? e.nome : '',
      nomeEsporte: s ? s.nome : '',
      local: [q?.nome, e?.nome].filter(Boolean).join(' · ') || 'Quadra removida'
    };
  }

  return { estabelecimentos, quadras, horarios, esportes,
           estabelecimento, quadra, horario, esporte, descrever };
}


function paraTextoData(data) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function proximasDatas(horario, quantidade = 6) {
  const datas = [];
  const dia = new Date();
  dia.setHours(0, 0, 0, 0);

  const agora = new Date();
  const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

  while (datas.length < quantidade) {
    const ehHoje = datas.length === 0 && dia.toDateString() === agora.toDateString();
    const jaPassou = ehHoje && emMinutos(horario.horaInicio) <= minutosAgora;

    if (dia.getDay() === horario.diaSemana && !jaPassou) {
      datas.push(new Date(dia));
    }
    dia.setDate(dia.getDate() + 1);
  }
  return datas;
}

function jaAconteceu(agendamento) {
  const fim = new Date(`${agendamento.dataAgendamento}T${agendamento.horaFim}`);
  return fim < new Date();
}

function valorDoHorario(horario, quadra) {
  const horas = (emMinutos(horario.horaFim) - emMinutos(horario.horaInicio)) / 60;
  return Number(quadra.valorHora) * horas;
}

function dataPorExtenso(textoData) {
  return paraData(textoData).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' });
}

function dataBlocoHtml(textoData) {
  const data = paraData(textoData);
  const mes = data.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  return `<div class="data-bloco"><span class="dia">${data.getDate()}</span><span class="mes">${mes}</span></div>`;
}
