package com.example.chatagent.service;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.chatagent.config.GeminiConfig;
import com.example.chatagent.entity.Conversation;
import com.example.chatagent.repository.ConversationRepository;

@Service
public class ChatService {

    private final ConversationRepository repository;
    private final GeminiConfig config;
    private final RestTemplate rest = new RestTemplate();

    public ChatService(ConversationRepository repository, GeminiConfig config) {
        this.repository = repository;
        this.config = config;
    }

    public String sendMessage(String userId, String message) {

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + config.getModel() + ":generateContent?key=" + config.getApiKey();

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "parts", List.of(
                                        Map.of("text", message)
                                )
                        )
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> requestEntity =
                new HttpEntity<>(requestBody, headers);

        try {
            // 📌 Gemini responde un Map<String, Object>
            Map<String, Object> response =
                    rest.postForObject(url, requestEntity, Map.class);

            // 📌 EXTRAEMOS candidates[0].content.parts[0].text
            List<Map<String, Object>> candidates =
                    (List<Map<String, Object>>) response.get("candidates");

            Map<String, Object> firstCandidate = candidates.get(0);

            Map<String, Object> content =
                    (Map<String, Object>) firstCandidate.get("content");

            List<Map<String, Object>> parts =
                    (List<Map<String, Object>>) content.get("parts");

            String text = (String) parts.get(0).get("text");

            // Guardar en DB
            repository.save(new Conversation(userId, message, text));

            return text;

        } catch (Exception e) {
            e.printStackTrace();
            return "❌ Error al conectarse a Gemini: " + e.getMessage();
        }
    }

    public List<Conversation> getHistory(String userId) {
        return repository.findByUserIdOrderByTimestampAsc(userId);
    }
}
