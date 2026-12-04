package fr.technorizon.radio;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.Reader;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

final class ProgrammeSchedule {
    static final ZoneId PARIS = ZoneId.of("Europe/Paris");

    static final class Slot {
        final DayOfWeek day;
        final LocalTime start;
        final LocalTime end;
        final String title;

        Slot(DayOfWeek day, LocalTime start, LocalTime end, String title) {
            this.day = day;
            this.start = start;
            this.end = end;
            this.title = title;
        }
    }

    static final class Entry {
        final String title;
        final ZonedDateTime startsAt;
        final ZonedDateTime endsAt;

        Entry(String title, ZonedDateTime startsAt, ZonedDateTime endsAt) {
            this.title = title;
            this.startsAt = startsAt;
            this.endsAt = endsAt;
        }
    }

    private final List<Slot> slots;

    private ProgrammeSchedule(List<Slot> slots) {
        this.slots = Collections.unmodifiableList(new ArrayList<>(slots));
    }

    static ProgrammeSchedule from(Reader source) throws IOException {
        List<Slot> slots = new ArrayList<>();
        Set<String> unique = new HashSet<>();
        BufferedReader reader = new BufferedReader(source);
        String line;
        int lineNumber = 0;
        while ((line = reader.readLine()) != null) {
            lineNumber++;
            line = line.trim();
            if (line.isEmpty() || line.startsWith("#")) continue;
            try {
                String[] fields = line.split("\\|", -1);
                if (fields.length != 4) throw new IllegalArgumentException("Expected 4 fields");
                DayOfWeek day = DayOfWeek.valueOf(fields[0].trim());
                LocalTime start = LocalTime.parse(fields[1].trim());
                LocalTime end = LocalTime.parse(fields[2].trim());
                String title = fields[3].trim();
                if (title.isEmpty() || start.equals(end) || !unique.add(day + "@" + start)) {
                    throw new IllegalArgumentException("Invalid title, duration, or duplicate start");
                }
                slots.add(new Slot(day, start, end, title));
            } catch (IllegalArgumentException | java.time.DateTimeException e) {
                throw new IOException("Invalid programmes row " + lineNumber, e);
            }
        }
        slots.sort(Comparator.comparing((Slot s) -> s.day).thenComparing(s -> s.start));
        List<Entry> check = new ProgrammeSchedule(slots).between(LocalDate.of(2026, 1, 5), 14);
        for (int i = 1; i < check.size(); i++) {
            if (check.get(i - 1).endsAt.isAfter(check.get(i).startsAt)) {
                throw new IOException("Overlapping programmes");
            }
        }
        return new ProgrammeSchedule(slots);
    }

    List<Entry> between(LocalDate first, int days) {
        if (days < 0 || days > 31) throw new IllegalArgumentException("Invalid window");
        List<Entry> entries = new ArrayList<>();
        for (int i = 0; i < days; i++) {
            LocalDate day = first.plusDays(i);
            for (Slot slot : slots) {
                if (day.getDayOfWeek() != slot.day) continue;
                LocalDate endDay = slot.end.isBefore(slot.start) ? day.plusDays(1) : day;
                entries.add(new Entry(slot.title, day.atTime(slot.start).atZone(PARIS),
                        endDay.atTime(slot.end).atZone(PARIS)));
            }
        }
        return entries;
    }
}
