/**
 * Arquivo de incorporação (embed) para o Chat Widget Moderno.
 * Este script injeta a estrutura HTML, os estilos CSS e toda a lógica
 * de interação em qualquer página onde for incluído.
 */

// 1. CSS Completo do Widget
const WIDGET_STYLES = `
    /* Animações */
    @keyframes pulse-glow {
        0% { box-shadow: 0 0 10px 3px rgba(37, 211, 102, 0.4); }
        50% { box-shadow: 0 0 18px 7px rgba(37, 211, 102, 0.6); }
        100% { box-shadow: 0 0 10px 3px rgba(37, 211, 102, 0.4); }
    }
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(30px); }
        to { opacity: 1; transform: translateY(0); }
    }

    /* 2. Estilo do Ícone Flutuante */
    #floating-widget-button {
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 60px;
        height: 60px;
        background: none;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        padding: 0;
        z-index: 9998;
        transition: transform 0.3s ease;
        animation: pulse-glow 2s infinite ease-in-out;
        box-shadow: 0 0 10px 3px rgba(37, 211, 102, 0.4); 
    }
    #floating-widget-button img {
        width: 100%;
        height: 100%;
        border-radius: 50%;
    }
    #floating-widget-button:hover {
        transform: scale(1.1);
    }
    
    /* 3. Estilo do Overlay (Modal) */
    #widget-overlay {
        display: none; 
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 9999;
        background-color: rgba(0, 0, 0, 0.7);
        -webkit-backdrop-filter: blur(8px);
        backdrop-filter: blur(8px);
        justify-content: center;
        align-items: center;
        padding: 20px;
        box-sizing: border-box;
    }

    /* 4. Estilo da caixa de conteúdo */
    .widget-content {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        background-color: #1f2937;
        color: #d1d5db;
        border: 1px solid rgba(255, 255, 255, 0.1);
        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
        border-radius: 16px;
        width: 100%;
        max-width: 400px;
        text-align: center;
        position: relative; 
        margin-top: 40px; 
        padding: 40px 30px 30px 30px;
    }
    
    /* 5. O Ícone Humano "meio dentro, meio fora" */
    .widget-avatar {
        position: absolute;
        top: -40px; 
        left: 50%;
        transform: translateX(-50%);
        width: 80px;
        height: 80px;
        border-radius: 50%;
        background: linear-gradient(135deg, #25D366, #128C7E);
        border: 4px solid #1f2937; 
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .widget-avatar svg {
        width: 40px;
        height: 40px;
        stroke: white;
        stroke-width: 1.5;
    }

    /* 6. Botão de fechar (o 'X') */
    #close-widget {
        position: absolute;
        top: 15px;
        right: 15px;
        font-size: 24px;
        color: #9ca3af; 
        cursor: pointer;
        border: none;
        background: none;
        transition: color 0.3s ease;
    }
    #close-widget:hover {
        color: white;
    }

    /* 7. Estilo do conteúdo interno */
    .widget-text-content {
        margin-top: 20px; 
        margin-bottom: 20px;
        line-height: 1.6;
    }
    .widget-text-content h4 {
        font-size: 1.2rem;
        font-weight: 600;
        color: #ffffff;
        margin: 0 0 8px 0;
        line-height: 1.3;
    }
    .widget-text-content p {
        font-size: 1rem;
        color: #d1d5db;
        margin: 0 0 16px 0;
    }
    
    /* BADGE */
    .specialist-badge {
        font-size: 0.9rem;
        color: #ffffff;
        background-color: #1a4d3b; 
        border-radius: 6px;
        padding: 6px 12px;
        display: inline-block; 
        margin-top: 15px; 
    }
    .specialist-badge strong {
        color: #ffffff;
        font-weight: 600;
    }

    /* Container para o input e o botão de envio */
    .input-send-container {
        display: flex;
        align-items: center;
        gap: 10px; 
    }
    .input-send-container input {
        flex-grow: 1;
        padding: 12px;
        border-radius: 8px;
        box-sizing: border-box;
        font-size: 1rem;
        background-color: #374151;
        border: 1px solid #4b5563;
        color: white;
        margin-bottom: 0; 
    }
    .input-send-container input::placeholder {
        color: #9ca3af;
    }
    .input-send-container input:focus {
        outline: none;
        border-color: #2563eb;
        box-shadow: 0 0 0 2px #2563eb;
    }

    /* Botão de enviar com ícone */
    #send-icon-button {
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: linear-gradient(135deg, #25D366, #128C7E);
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
        flex-shrink: 0;
    }
    #send-icon-button svg {
        width: 24px;
        height: 24px;
        fill: white;
        transform: translateX(2px);
    }
    #send-icon-button:hover {
        transform: scale(1.1);
        box-shadow: 0 6px 15px rgba(37, 211, 102, 0.3);
    }
    
    /* Classes de Animação para JS */
    .animate-fade-in { animation: fadeIn 0.3s ease-out forwards; }
    .animate-fade-in-up { animation: fadeInUp 0.4s ease-out forwards; }
`;


// 2. Estrutura HTML do Widget
const WIDGET_HTML = `
    <!-- O ÍCONE FLUTUANTE -->
    <button id="floating-widget-button">
        <img src="https://static.vecteezy.com/system/resources/previews/018/930/564/non_2x/whatsapp-logo-whatsapp-icon-whatsapp-transparent-free-png.png" alt="Abrir chat">
    </button>

    <!-- O OVERLAY QUE ABRE -->
    <div id="widget-overlay">
        <div class="widget-content">
            
            <!-- O ÍCONE HUMANO -->
            <div class="widget-avatar">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                </svg>
            </div>
            
            <!-- Botão de Fechar 'X' -->
            <button id="close-widget">&times;</button>
            
            <!-- Conteúdo de texto estruturado -->
            <div class="widget-text-content">
                <h4>Pague no boleto ou cartão.<br>Comece seu tratamento rapidamente!</h4>
                <p>Pergunte preços, informações e conte seu caso.</p>
            </div>
            
            <!-- Container para Input e Botão de Ícone -->
            <div class="input-send-container">
                <input type="tel" id="phone" placeholder="(XX) XXXXX-XXXX" maxlength="15">
                <button id="send-icon-button">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                </button>
            </div>

            <!-- BADGE MOVIDO E ESTILIZADO -->
            <div class="specialist-badge">
                Especialista da vez: <strong>Leonardo</strong>
            </div>

        </div>
    </div>
`;


// 3. Função Principal de Inicialização
function initializeChatWidget() {
    // A. Injetar Estilos
    const styleTag = document.createElement('style');
    styleTag.textContent = WIDGET_STYLES;
    document.head.appendChild(styleTag);

    // B. Injetar HTML (Adicionando ao final do body)
    const container = document.createElement('div');
    container.innerHTML = WIDGET_HTML;
    document.body.appendChild(container);
    
    // C. Configurar Lógica do Widget
    setupEventListeners();
}

// 4. Lógica e Event Listeners
function setupEventListeners() {
    const openButton = document.getElementById('floating-widget-button');
    const closeButton = document.getElementById('close-widget');
    const overlay = document.getElementById('widget-overlay');
    const widgetContent = overlay ? overlay.querySelector('.widget-content') : null;
    const sendIconButton = document.getElementById('send-icon-button'); 

    if (!overlay || !widgetContent) {
        console.error("Chat Widget: Não foi possível encontrar os elementos principais.");
        return;
    }
    
    function openWidget() {
        overlay.style.display = 'flex';
        // Gerencia classes de animação
        overlay.classList.remove('animate-fade-out'); 
        widgetContent.classList.remove('animate-fade-out-up'); 
        
        overlay.classList.add('animate-fade-in');
        widgetContent.classList.add('animate-fade-in-up');
    }

    function closeWidget() {
        // Seria ideal ter animação de saída aqui, mas para manter o código menor, apenas removemos as classes e escondemos.
        overlay.classList.remove('animate-fade-in');
        widgetContent.classList.remove('animate-fade-in-up');
        overlay.style.display = 'none';
    }

    // Botão Flutuante para Abrir
    openButton?.addEventListener('click', openWidget);
    
    // Botão 'X' para Fechar
    closeButton?.addEventListener('click', closeWidget);

    // Fechar ao clicar no fundo (overlay)
    overlay.addEventListener('click', function(event) {
        if (event.target === overlay) {
            closeWidget();
        }
    });
    
    // Lógica de Envio
    sendIconButton?.addEventListener('click', function() {
        const phoneNumberInput = document.getElementById('phone');
        const phoneNumber = phoneNumberInput ? phoneNumberInput.value : '';
        
        if (phoneNumber) {
            // Em uma aplicação real, você usaria window.open para o WhatsApp:
            // const whatsappLink = `https://wa.me/55${phoneNumber.replace(/\D/g, '')}`;
            // window.open(whatsappLink, '_blank');
            
            // Usando alert() apenas para o protótipo, mas deve ser substituído por modal customizado.
            alert('Número de telefone enviado: ' + phoneNumber + '\nVocê seria redirecionado para o WhatsApp.');
            
            closeWidget(); 
        } else {
            alert('Por favor, insira um número de telefone.');
        }
    });
}

// 5. Garantir que a inicialização ocorra após o DOM estar pronto
document.addEventListener('DOMContentLoaded', initializeChatWidget);
