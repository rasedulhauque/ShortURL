package com.workday.worklink.controller;


import java.net.URI;
import java.util.*;
import java.util.Optional;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.workday.worklink.model.WorklinkItem;
import com.workday.worklink.service.WorklinkService;
import com.workday.worklink.web.CreateWorklinkRequest;
import com.workday.worklink.web.UpdateWorklinkRequest;


@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class WorklinkController {


    private final WorklinkService service;


    // GET all
    @GetMapping("/worklinks")
    public List<WorklinkItem> getAll() { return service.getAll(); }


    // GET full by worklink
    @GetMapping("/worklinks/{worklink}")
    public ResponseEntity<WorklinkItem> getByWorklink(@PathVariable String worklink) {
        return service.getByWorklink(worklink)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    // GET full by id
    @GetMapping("/worklinks/id/{id}")
    public ResponseEntity<WorklinkItem> getById(@PathVariable String id) {
        return service.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    // GET just the URL for a worklink
    @GetMapping("/worklinks/{worklink}/url")
    public ResponseEntity<Map<String,String>> getUrlByWorklink(@PathVariable String worklink) {
        return service.getByWorklink(worklink)
                .map(item -> ResponseEntity.ok(Map.of("url", item.getUrl())))
                .orElse(ResponseEntity.notFound().build());
    }


    // POST create new
    @PostMapping("/worklinks")
    public ResponseEntity<?> create(@Valid @RequestBody CreateWorklinkRequest req) {
        try {
            WorklinkItem created = service.create(WorklinkItem.newItem(req.getWorklink(), req.getUrl(), req.getOwner()));
            return ResponseEntity.created(URI.create("/api/worklinks/" + created.getWorklink())).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        }
    }


    // PUT update existing by worklink
    @PutMapping("/worklinks/{worklink}")
    public ResponseEntity<?> update(@PathVariable String worklink, @RequestBody UpdateWorklinkRequest req) {
        try {
            WorklinkItem patch = WorklinkItem.builder().url(req.getUrl()).build();
            WorklinkItem updated = service.updateByWorklink(worklink, patch);
            return ResponseEntity.ok(updated);
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }


    // DELETE by worklink
    @DeleteMapping("/worklinks/{worklink}")
    public ResponseEntity<Void> delete(@PathVariable String worklink) {
        service.deleteByWorklink(worklink);
        return ResponseEntity.noContent().build();
    }
}
