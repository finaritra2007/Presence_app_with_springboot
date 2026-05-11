package com.presence.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CoursRequest {

    @NotBlank
    private String nom;

    private String description;

    @NotNull
    private Integer seuilAbsence;
}