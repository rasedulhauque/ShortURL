package com.workday.worklink.service;

import com.workday.worklink.model.WorklinkItem;
import com.workday.worklink.repository.WorklinkRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;


import java.time.Instant;
import java.util.*;


@Service
@RequiredArgsConstructor
public class WorklinkService {


    private final WorklinkRepository repository;


    public List<WorklinkItem> getAll() { return repository.findAll(); }


    public Optional<WorklinkItem> getByWorklink(String worklink) { return repository.findByWorklink(worklink); }


    public Optional<WorklinkItem> getById(String id) { return repository.findById(id); }


    public WorklinkItem create(WorklinkItem item) {
        if (repository.findByWorklink(item.getWorklink()).isPresent()) {
            throw new IllegalArgumentException("worklink already exists");
        }
        Instant now = Instant.now();
        if (item.getId() == null || item.getId().isBlank()) {
            item.setId(UUID.randomUUID().toString());
        }
        item.setCreatedAt(now);
        item.setModifiedAt(now);
        repository.save(item);
        return item;
    }


    public WorklinkItem updateByWorklink(String worklink, WorklinkItem patch) {
        WorklinkItem existing = repository.findByWorklink(worklink)
                .orElseThrow(() -> new NoSuchElementException("worklink not found"));
        if (patch.getUrl() != null) existing.setUrl(patch.getUrl());
        if (patch.getOwner() != null) existing.setOwner(patch.getOwner());
        existing.setModifiedAt(Instant.now());
        repository.update(existing);
        return existing;
    }


    public void deleteByWorklink(String worklink) { repository.deleteByWorklink(worklink); }
}
