package com.example.chatagent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties
public class ChatAgentApplication {
    public static void main(String[] args) {
        SpringApplication.run(ChatAgentApplication.class, args);
    }
}
