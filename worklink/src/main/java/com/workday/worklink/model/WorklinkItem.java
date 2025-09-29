package com.workday.worklink.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbAttribute;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbBean;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbPartitionKey;
import software.amazon.awssdk.enhanced.dynamodb.mapper.annotations.DynamoDbSecondaryPartitionKey;

import java.time.Instant;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;


@DynamoDbBean
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WorklinkItem {


    private String worklink;
    private String id;
    private String url;
    private String owner;
    private Instant createdAt;
    private Instant modifiedAt;


    @DynamoDbPartitionKey
    @DynamoDbAttribute("worklink")
    public String getWorklink() { return worklink; }


    @DynamoDbSecondaryPartitionKey(indexNames = "id-index")
    @DynamoDbAttribute("id")
    public String getId() { return id; }


    // timestamps
    @DynamoDbAttribute("createdAt")
    public Instant getCreatedAt() { return createdAt; }


    @DynamoDbAttribute("modifiedAt")
    public Instant getModifiedAt() { return modifiedAt; }


    @DynamoDbAttribute("url")
    public String getUrl() { return url; }

    @DynamoDbAttribute("owner")
    public String getOwner() { return owner; }

    // helpers
    public static WorklinkItem newItem(String worklink, String url, String owner) {
        Instant now = Instant.now();
        return WorklinkItem.builder()
                .worklink(worklink)
                .id(UUID.randomUUID().toString())
                .url(url)
                .owner(owner)
                .createdAt(now)
                .modifiedAt(now)
                .build();
    }
}