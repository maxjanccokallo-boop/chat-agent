// chat.js (GUARDADO PERSISTENTE CON LOCALSTORAGE)
let isProcessing = false;

// Nuevo: Funciones para manejar la persistencia del historial de títulos
const CHAT_HISTORY_KEY = 'chatTitlesHistory';

const getRecentConversations = () => {
    // Intenta obtener la lista del localStorage. Si no existe, devuelve un array vacío.
    const history = localStorage.getItem(CHAT_HISTORY_KEY);
    // Aseguramos que los títulos iniciales solo se carguen la primera vez
    const initialTitles = [
        "Resumen de Pruebas de Sistemas",
        "Recomendar Linux...",
        "Crear Proyecto Spring Boot...",
        "Redactar correo para reunión...",
    ];

    if (history) {
        return JSON.parse(history);
    } else {
        // Inicializar localStorage con los títulos por defecto
        localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(initialTitles));
        return initialTitles;
    }
};

const saveRecentConversations = (conversations) => {
    // Guarda la lista completa de títulos en localStorage
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(conversations));
};


// --------------------- INICIALIZACIÓN ---------------------

// ENTER PARA ENVIAR
$("#message-input").keypress(function (e) {
    if (e.which === 13 && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// --------------------- MANEJO DE CHAT ---------------------

function sendMessage() {
    const message = $("#message-input").val().trim();
    if (!message) return;

    // BLOQUEAR SI ESTÁ PROCESANDO
    if (isProcessing) {
        alert("La IA está respondiendo. Espera un momento...");
        return;
    }

    isProcessing = true;

    // Borrar el mensaje de bienvenida al iniciar la conversación
    $("#welcome-screen").remove(); 

    appendUser(message);
    $("#message-input").val("");
    // autoResize debe estar definido en tu HTML o script separado
    if (typeof autoResize === 'function') autoResize(document.getElementById('message-input'));

    showTyping();

    $.ajax({
        url: "/chat/send",
        method: "POST",
        data: { userId: userId, message: message },
        success: function (response) {
            hideTyping();
            appendBot(response); 
        },
        error: function (xhr) {
            hideTyping();
            appendBot("❌ Error al conectarse con la IA. Intenta nuevamente.");
        },
        complete: function () {
            isProcessing = false;
        }
    });
}

// --------------------- MANEJO DE HISTORIAL PERSISTENTE ---------------------

// FUNCIÓN CLAVE: Guarda el chat actual y lo limpia
function clearChat() {
    // 1. Verificar si hay mensajes para guardar
    const allUserBubbles = $("#messages").children('.message-container-user');
    
    if (allUserBubbles.length > 0 && !isProcessing) {
        // Obtener el primer mensaje del usuario para usarlo como título
        const firstMessage = allUserBubbles.first().find('.bubble-user').text().trim();
        
        if (firstMessage) {
            let title = firstMessage;
            if (title.length > 30) {
                title = title.substring(0, 30) + "...";
            }
            
            // 2. GUARDADO REAL: Añadir al historial y guardar en localStorage
            const conversations = getRecentConversations();
            conversations.unshift(title); // Añadir al inicio
            saveRecentConversations(conversations); // Guardar
            
            // 3. Renderizar el historial actualizado en el sidebar
            renderSidebarHistory();
            
            console.log(`Conversación Guardada: ${title}`);
        }
    }
    
    
    $("#messages").empty();
    if ($("#welcome-screen").length === 0) {
        $("#messages").append(`
             <div id="welcome-screen" class="flex flex-col items-center justify-center h-full text-center">
                 <div class="mb-8">
                     <h1 class="text-5xl font-light mb-2 text-[#5f6368] dark:text-gray-400">Hola, Max</h1>
                     <p class="text-xl text-gray-500 dark:text-gray-500">¿Cómo puedo ayudarte hoy?</p>
                 </div>
             </div>
        `);
    }
}


function loadHistory() {
    $.get("/chat/history", { userId: userId }, function (history) {
        $("#messages").empty();

        history.forEach(conv => {
            appendUser(conv.message);
            appendBot(conv.response);
        });
        $("#welcome-screen").remove(); 
    });
}


function renderSidebarHistory() {
    const historyDiv = $("#history-list");
    historyDiv.empty();
    
    const conversations = getRecentConversations(); 

    conversations.forEach(title => { 
        historyDiv.append(`
            <div class="sidebar-item p-3 rounded-xl cursor-pointer text-sm transition text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#383838]">
                ${title}
            </div>
        `);
    });
}



function appendUser(text) {
    $("#messages").append(`
        <div class="message-container-user flex justify-end">
            <div class="bubble-user">${escapeHtml(text)}</div>
        </div>
    `);
    scrollBottom();
}


function appendBot(text) {
    $("#messages").append(`
        <div class="message-container-bot flex items-start gap-2">
            <span class="material-symbols-rounded text-2xl text-blue-500 dark:text-blue-400 mt-1">auto_awesome</span>
            <div class="bubble-bot">${formatMarkdown(text)}</div>
        </div>
    `);
    scrollBottom();
}


function showTyping() {

    $("#messages").append(`
        <div id="typing" class="message-container-bot flex items-start gap-2">
            <span class="material-symbols-rounded text-2xl text-blue-500 dark:text-blue-400 mt-1">auto_awesome</span>
            <div class="bubble-bot typing-animation">...</div>
        </div>
    `);
    scrollBottom();
}

function hideTyping() {
    $("#typing").remove();
}


function scrollBottom() {
    const div = document.getElementById("messages");
    div.scrollTop = div.scrollHeight;
}


function escapeHtml(text) {
    return $("<div>").text(text).html();
}

function formatMarkdown(text) {
    return escapeHtml(text)
        .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
        .replace(/`(.*?)`/g, "<code>$1</code>")
        .replace(/\n/g, "<br>");
}


$(document).ready(() => {

    renderSidebarHistory(); 
});