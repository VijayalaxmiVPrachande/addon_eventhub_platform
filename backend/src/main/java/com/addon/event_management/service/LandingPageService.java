package com.addon.event_management.service;

import com.addon.event_management.dto.*;
import com.addon.event_management.entity.Event;
import com.addon.event_management.entity.EventSection;
import com.addon.event_management.entity.SectionType;
import com.addon.event_management.exception.ApiException;
import com.addon.event_management.repository.EventRepository;
import com.addon.event_management.repository.EventSectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.util.*;

@Service
@RequiredArgsConstructor
public class LandingPageService {

    public static final Set<String> ALLOWED_FONTS = Set.of(
            "Inter", "Plus Jakarta Sans", "Playfair Display", "Roboto", "Space Grotesk"
    );

    private static final int MAX_SECTIONS = 15;
    private static final int MAX_ITEMS = 30;

    private final EventService eventService;
    private final EventRepository eventRepository;
    private final EventSectionRepository sectionRepository;
    private final FileStorageService fileStorageService;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public LandingPageResponse getPage(Long orgId, Long eventId) {
        Event event = eventService.findOwned(orgId, eventId);
        return new LandingPageResponse(toSettingsResponse(event), listSections(orgId, eventId));
    }

    @Transactional
    public LandingPageResponse updateSettings(Long orgId, Long eventId, PageSettingsRequest req) {
        Event event = eventService.findOwned(orgId, eventId);
        if (!ALLOWED_FONTS.contains(req.fontFamily())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Unsupported font family");
        }
        event.setHeadline(trimOrNull(req.headline()));
        event.setTagline(trimOrNull(req.tagline()));
        event.setHighlights(cleanHighlights(req.highlights()));
        event.setTemplate(req.template());
        event.setPrimaryColor(req.primaryColor());
        event.setFontFamily(req.fontFamily());
        eventRepository.save(event);
        return new LandingPageResponse(toSettingsResponse(event), listSections(orgId, eventId));
    }

    @Transactional(readOnly = true)
    public List<SectionResponse> listSections(Long orgId, Long eventId) {
        eventService.findOwned(orgId, eventId);
        return sectionRepository.findByEvent_IdOrderByPositionAsc(eventId)
                .stream().map(this::toSectionResponse).toList();
    }

    @Transactional
    public List<SectionResponse> addSection(Long orgId, Long eventId, SectionRequest req) {
        Event event = eventService.findOwned(orgId, eventId);
        List<EventSection> existing = sectionRepository.findByEvent_IdOrderByPositionAsc(eventId);
        if (existing.size() >= MAX_SECTIONS) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "At most " + MAX_SECTIONS + " sections are allowed");
        }
        Map<String, Object> sanitized = validateAndSanitizeContent(req.type(), req.content());

        EventSection section = new EventSection();
        section.setEvent(event);
        section.setType(req.type());
        section.setTitle(req.title().trim());
        section.setContent(writeJson(sanitized));
        section.setVisible(req.visible() == null || req.visible());
        section.setPosition(existing.stream().mapToInt(EventSection::getPosition).max().orElse(-1) + 1);
        sectionRepository.save(section);
        return listSections(orgId, eventId);
    }

    @Transactional
    public List<SectionResponse> updateSection(Long orgId, Long eventId, Long sectionId, SectionRequest req) {
        eventService.findOwned(orgId, eventId);
        EventSection section = sectionRepository.findByIdAndEvent_Id(sectionId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Section not found"));
        if (section.getType() != req.type()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Section type cannot be changed");
        }
        Map<String, Object> sanitized = validateAndSanitizeContent(req.type(), req.content());
        section.setTitle(req.title().trim());
        section.setContent(writeJson(sanitized));
        if (req.visible() != null) {
            section.setVisible(req.visible());
        }
        sectionRepository.save(section);
        return listSections(orgId, eventId);
    }

    @Transactional
    public List<SectionResponse> toggleVisibility(Long orgId, Long eventId, Long sectionId) {
        eventService.findOwned(orgId, eventId);
        EventSection section = sectionRepository.findByIdAndEvent_Id(sectionId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Section not found"));
        section.setVisible(!section.isVisible());
        sectionRepository.save(section);
        return listSections(orgId, eventId);
    }

    @Transactional
    public List<SectionResponse> deleteSection(Long orgId, Long eventId, Long sectionId) {
        eventService.findOwned(orgId, eventId);
        EventSection section = sectionRepository.findByIdAndEvent_Id(sectionId, eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Section not found"));
        sectionRepository.delete(section);
        return listSections(orgId, eventId);
    }

    @Transactional
    public List<SectionResponse> reorderSections(Long orgId, Long eventId, List<Long> ids) {
        eventService.findOwned(orgId, eventId);
        List<EventSection> sections = sectionRepository.findByEvent_IdOrderByPositionAsc(eventId);
        Set<Long> requested = new HashSet<>(ids);
        Set<Long> actual = new HashSet<>();
        sections.forEach(s -> actual.add(s.getId()));
        if (requested.size() != ids.size() || !requested.equals(actual)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Order must include every section of this event once");
        }
        Map<Long, EventSection> byId = new HashMap<>();
        sections.forEach(s -> byId.put(s.getId(), s));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).setPosition(i);
        }
        sectionRepository.saveAll(sections);
        return listSections(orgId, eventId);
    }

    public String uploadSectionImage(Long orgId, Long eventId, MultipartFile file) {
        eventService.findOwned(orgId, eventId);
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please choose an image file");
        }
        return fileStorageService.storeImage(file, "sections");
    }

    // ---- mapping helpers ----

    public PageSettingsResponse toSettingsResponse(Event e) {
        return new PageSettingsResponse(
                e.getHeadline(),
                e.getTagline(),
                e.getHighlights() == null ? List.of() : new ArrayList<>(e.getHighlights()),
                e.getTemplate(),
                e.getPrimaryColor(),
                e.getFontFamily(),
                e.getBannerPath(),
                e.getLogoPath()
        );
    }

    public SectionResponse toSectionResponse(EventSection s) {
        return new SectionResponse(
                s.getId(),
                s.getType(),
                s.getTitle(),
                readJson(s.getContent()),
                s.getPosition(),
                s.isVisible()
        );
    }

    // ---- validation & sanitization ----

    private List<String> cleanHighlights(List<String> raw) {
        List<String> cleaned = new ArrayList<>();
        if (raw == null) return cleaned;
        for (String h : raw) {
            if (h == null) continue;
            String t = h.trim();
            if (t.isEmpty()) continue;
            if (t.length() > 120) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Each highlight must be at most 120 characters");
            }
            cleaned.add(t);
        }
        return cleaned;
    }

    private Map<String, Object> validateAndSanitizeContent(SectionType type, Map<String, Object> raw) {
        if (raw == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Section content is required");
        }
        return switch (type) {
            case ABOUT -> Map.of("body", requireText(raw, "body", 5000, "About text"));
            case VENUE -> {
                Map<String, Object> out = new LinkedHashMap<>();
                out.put("address", requireText(raw, "address", 500, "Address"));
                out.put("mapLink", optionalUrl(raw, "mapLink", false, "Map link"));
                out.put("notes", optionalText(raw, "notes", 1000, "Venue notes"));
                yield out;
            }
            case CONTACT -> {
                Map<String, Object> out = new LinkedHashMap<>();
                out.put("email", optionalText(raw, "email", 150, "Contact email"));
                out.put("phone", optionalText(raw, "phone", 30, "Contact phone"));
                out.put("website", optionalUrl(raw, "website", false, "Website"));
                if (out.get("email").toString().isEmpty() && out.get("phone").toString().isEmpty()
                        && out.get("website").toString().isEmpty()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Provide at least an email, phone, or website");
                }
                yield out;
            }
            case SCHEDULE -> Map.of("items", sanitizeItems(raw, item -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("time", requireText(item, "time", 60, "Schedule time"));
                m.put("title", requireText(item, "title", 150, "Session title"));
                m.put("description", optionalText(item, "description", 500, "Description"));
                return m;
            }));
            case SPEAKERS -> Map.of("items", sanitizeItems(raw, item -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("name", requireText(item, "name", 120, "Speaker name"));
                m.put("role", optionalText(item, "role", 150, "Speaker role"));
                m.put("bio", optionalText(item, "bio", 600, "Speaker bio"));
                m.put("photoUrl", optionalUrl(item, "photoUrl", true, "Photo URL"));
                return m;
            }));
            case SPONSORS -> Map.of("items", sanitizeItems(raw, item -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("name", requireText(item, "name", 120, "Sponsor name"));
                m.put("logoUrl", optionalUrl(item, "logoUrl", true, "Logo URL"));
                m.put("website", optionalUrl(item, "website", false, "Sponsor website"));
                return m;
            }));
            case FAQ -> Map.of("items", sanitizeItems(raw, item -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("question", requireText(item, "question", 300, "Question"));
                m.put("answer", requireText(item, "answer", 1500, "Answer"));
                return m;
            }));
        };
    }

    private interface ItemSanitizer {
        Map<String, Object> sanitize(Map<String, Object> item);
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> sanitizeItems(Map<String, Object> raw, ItemSanitizer sanitizer) {
        Object itemsObj = raw.get("items");
        if (!(itemsObj instanceof List<?> list) || list.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Add at least one item to this section");
        }
        if (list.size() > MAX_ITEMS) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "At most " + MAX_ITEMS + " items are allowed");
        }
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object o : list) {
            if (!(o instanceof Map<?, ?> map)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid item format");
            }
            result.add(sanitizer.sanitize((Map<String, Object>) map));
        }
        return result;
    }

    private String requireText(Map<String, Object> map, String key, int maxLen, String label) {
        String val = optionalText(map, key, maxLen, label);
        if (val.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, label + " is required");
        }
        return val;
    }

    private String optionalText(Map<String, Object> map, String key, int maxLen, String label) {
        Object v = map.get(key);
        if (v == null) return "";
        String s = v.toString().trim();
        if (s.length() > maxLen) {
            throw new ApiException(HttpStatus.BAD_REQUEST, label + " must be at most " + maxLen + " characters");
        }
        return s;
    }

    private String optionalUrl(Map<String, Object> map, String key, boolean allowLocalUpload, String label) {
        String url = optionalText(map, key, 500, label);
        if (url.isEmpty()) return "";
        boolean isHttp = url.startsWith("http://") || url.startsWith("https://");
        boolean isLocal = allowLocalUpload && url.startsWith("/uploads/");
        if (!isHttp && !isLocal) {
            throw new ApiException(HttpStatus.BAD_REQUEST, label + " must start with http:// or https://");
        }
        return url;
    }

    private String trimOrNull(String s) {
        if (s == null) return null;
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }

    private String writeJson(Map<String, Object> data) {
        try {
            return objectMapper.writeValueAsString(data);
        } catch (Exception e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not serialize section content");
        }
    }

    private Map<String, Object> readJson(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Map.of();
        }
    }
}
