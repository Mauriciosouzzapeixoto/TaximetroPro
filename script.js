let tempoAcumulado = 0;
let momentoInicio = null;
let rodando = false;
let intervalo = null;
let tituloServico = '';

const displayTempo = document.getElementById('cronometro');
const displayValor = document.getElementById('valorTotal');
const btnIniciar = document.getElementById('iniciar');
const btnPausar = document.getElementById('pausar');
const btnParar = document.getElementById('parar');

function salvarEstado() {
    const estado = {
        tempoAcumulado,
        momentoInicio,
        rodando,
        tituloServico,
        taxa: document.getElementById('taxa').value
    };
    localStorage.setItem('taximetro_estado', JSON.stringify(estado));
}

function carregarEstado() {
    const estadoSalvo = localStorage.getItem('taximetro_estado');
    if (estadoSalvo) {
        const estado = JSON.parse(estadoSalvo);
        tempoAcumulado = estado.tempoAcumulado || 0;
        momentoInicio = estado.momentoInicio;
        rodando = estado.rodando || false;
        tituloServico = estado.tituloServico || '';
        
        if (estado.taxa) {
            document.getElementById('taxa').value = estado.taxa;
        }
        
        if (estado.tituloServico) {
            document.getElementById('titulo').value = estado.tituloServico;
        }
        
        if (rodando) {
            restaurarTimerRodando();
        }
    }
}

function restaurarTimerRodando() {
    btnIniciar.disabled = true;
    btnPausar.disabled = false;
    btnParar.disabled = false;
    document.getElementById('taxa').disabled = true;
    
    document.getElementById('statusServico').innerHTML = `<strong style="color:var(--primary-color)">● Em execução:</strong> ${tituloServico}`;
    btnIniciar.innerHTML = '<i class="fas fa-play"></i> Continuar';
    
    intervalo = setInterval(() => {
        atualizarDados();
        salvarEstado();
    }, 1000);
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && rodando) {
        atualizarDados();
        salvarEstado();
    }
});

window.addEventListener('beforeunload', () => {
    if (rodando) {
        salvarEstado();
    }
});

window.addEventListener('focus', () => {
    if (rodando) {
        atualizarDados();
        salvarEstado();
    }
});

window.addEventListener('blur', () => {
    if (rodando) {
        salvarEstado();
    }
});

window.addEventListener('load', () => {
    carregarEstado();
    atualizarDados();
});

function formatar(n) { return n < 10 ? '0' + n : n; }

function atualizarDados() {
    let totalSegundos = tempoAcumulado;
    if (rodando && momentoInicio) {
        totalSegundos += Math.floor((Date.now() - momentoInicio) / 1000);
    }

    const h = Math.floor(totalSegundos / 3600);
    const m = Math.floor((totalSegundos % 3600) / 60);
    const s = totalSegundos % 60;

    const tempoTexto = `${formatar(h)}:${formatar(m)}:${formatar(s)}`;
    displayTempo.textContent = tempoTexto;

    const taxa = parseFloat(document.getElementById('taxa').value) || 0;
    const valor = (totalSegundos / 3600) * taxa;
    displayValor.textContent = valor.toFixed(2);

    return { tempoTexto, valor, taxa };
}

btnIniciar.onclick = () => {
    const titulo = document.getElementById('titulo').value.trim();
    if (!titulo) return alert("Por favor, dê um título ao serviço.");

    tituloServico = titulo;
    rodando = true;
    momentoInicio = Date.now();
    intervalo = setInterval(() => {
        atualizarDados();
        salvarEstado();
    }, 1000);

    document.getElementById('statusServico').innerHTML = `<strong style="color:var(--primary-color)">● Em execução:</strong> ${tituloServico}`;
    
    btnIniciar.disabled = true;
    btnPausar.disabled = false;
    btnParar.disabled = false;
    document.getElementById('taxa').disabled = true;
    
    salvarEstado();
};

btnPausar.onclick = () => {
    tempoAcumulado += Math.floor((Date.now() - momentoInicio) / 1000);
    rodando = false;
    clearInterval(intervalo);
    
    btnIniciar.disabled = false;
    btnIniciar.innerHTML = '<i class="fas fa-play"></i> Continuar';
    btnPausar.disabled = true;
    
    salvarEstado();
};

btnParar.onclick = () => {
    const dados = atualizarDados();
    
    document.getElementById('reciboTitulo').textContent = tituloServico || document.getElementById('titulo').value;
    document.getElementById('reciboTempo').textContent = dados.tempoTexto;
    document.getElementById('reciboTaxa').textContent = dados.taxa.toFixed(2);
    document.getElementById('reciboValorFinal').textContent = dados.valor.toFixed(2);

    document.getElementById('modalRecibo').style.display = 'flex';
    clearInterval(intervalo);
    
    rodando = false;
    tempoAcumulado = 0;
    momentoInicio = null;
    tituloServico = '';
    
    localStorage.removeItem('taximetro_estado');
};

setInterval(() => {
    if (rodando) {
        salvarEstado();
    }
}, 5000);