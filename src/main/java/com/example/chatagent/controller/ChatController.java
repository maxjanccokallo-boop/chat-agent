package com.example.chatagent.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

import com.example.chatagent.entity.Conversation;
import com.example.chatagent.service.ChatService;

@Controller
public class ChatController {

    private final ChatService chatService;
    private static final ThreadLocal<String> USER_SESSION = new ThreadLocal<>();

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping("/")
    public String chatView(Model model) {

        String userId = USER_SESSION.get();

        if (userId == null) {
            userId = UUID.randomUUID().toString();
            USER_SESSION.set(userId);
        }

        model.addAttribute("userId", userId);
        return "chat";
    }

    @PostMapping("/chat/send")
    @ResponseBody
    public String sendMessage(
            @RequestParam String userId,
            @RequestParam String message
    ) {
        return chatService.sendMessage(userId, message);
    }

    @GetMapping("/chat/history")
    @ResponseBody
    public List<Conversation> getHistory(@RequestParam String userId) {
        return chatService.getHistory(userId);
    }
}
