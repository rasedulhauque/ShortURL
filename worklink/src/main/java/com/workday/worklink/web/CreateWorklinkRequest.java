package com.workday.worklink.web;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;


import java.util.Map;


@Data
public class CreateWorklinkRequest {
    @NotBlank
    private String worklink; // unique key
    @NotBlank
    private String url;
    private String owner;
}
