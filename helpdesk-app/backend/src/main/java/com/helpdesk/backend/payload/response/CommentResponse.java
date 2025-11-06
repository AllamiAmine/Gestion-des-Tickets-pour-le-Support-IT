package com.helpdesk.backend.payload.response;

import com.helpdesk.backend.model.Comment;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentResponse {
    private Long id;
    private String content;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private boolean isInternal;
    private UserSummary user;
    
    @Data
    public static class UserSummary {
        private Long id;
        private String username;
        private String firstName;
        private String lastName;
        
        public UserSummary(Long id, String username, String firstName, String lastName) {
            this.id = id;
            this.username = username;
            this.firstName = firstName;
            this.lastName = lastName;
        }
    }
    
    public static CommentResponse fromComment(Comment comment) {
        CommentResponse response = new CommentResponse();
        response.setId(comment.getId());
        response.setContent(comment.getContent());
        response.setCreatedAt(comment.getCreatedAt());
        response.setUpdatedAt(comment.getUpdatedAt());
        response.setInternal(comment.isInternal());
        
        if (comment.getUser() != null) {
            response.setUser(new UserSummary(
                comment.getUser().getId(),
                comment.getUser().getUsername(),
                comment.getUser().getFirstName(),
                comment.getUser().getLastName()
            ));
        }
        
        return response;
    }
}
