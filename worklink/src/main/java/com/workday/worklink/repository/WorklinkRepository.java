package com.workday.worklink.repository;

import com.workday.worklink.model.WorklinkItem;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Repository;
import software.amazon.awssdk.enhanced.dynamodb.*;
import software.amazon.awssdk.enhanced.dynamodb.model.*;
import software.amazon.awssdk.services.dynamodb.model.AttributeValue;


import java.util.*;
import java.util.stream.Collectors;


@Repository
@RequiredArgsConstructor
public class WorklinkRepository {


    private final DynamoDbEnhancedClient enhancedClient;


    @Value("${app.dynamodb.tableName}")
    private String tableName;


    private DynamoDbTable<WorklinkItem> table() {
        return enhancedClient.table(tableName, TableSchema.fromBean(WorklinkItem.class));
    }


    public Optional<WorklinkItem> findByWorklink(String worklink) {
        Key key = Key.builder().partitionValue(worklink).build();
        return Optional.ofNullable(table().getItem(r -> r.key(key)));
    }


    public Optional<WorklinkItem> findById(String id) {
// Query the GSI "id-index"
        DynamoDbIndex<WorklinkItem> index = table().index("id-index");
        PageIterable<WorklinkItem> pages = (PageIterable<WorklinkItem>) index.query(r -> r.queryConditional(QueryConditional.keyEqualTo(k -> k.partitionValue(id))));
        return pages.items().stream().findFirst();
    }


    public List<WorklinkItem> findAll() {
        return table().scan().items().stream().collect(Collectors.toList());
    }


    public void save(WorklinkItem item) {
        table().putItem(item);
    }


    public void update(WorklinkItem item) {
        table().updateItem(item);
    }


    public void deleteByWorklink(String worklink) {
        Key key = Key.builder().partitionValue(worklink).build();
        table().deleteItem(r -> r.key(key));
    }
}
