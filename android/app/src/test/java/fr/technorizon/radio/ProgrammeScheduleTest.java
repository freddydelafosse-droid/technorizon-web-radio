package fr.technorizon.radio;

import static org.junit.Assert.*;
import java.io.IOException;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.List;
import org.junit.Test;

public final class ProgrammeScheduleTest {
    @Test public void actualGridExpandsOneWeekFromAnyDate() throws Exception {
        try (java.io.Reader asset = Files.newBufferedReader(
                Paths.get("src/main/assets/programmes.txt"), StandardCharsets.UTF_8)) {
            LocalDate friday = LocalDate.of(2026, 12, 4);
            List<ProgrammeSchedule.Entry> result = ProgrammeSchedule.from(asset).between(friday, 7);
            assertEquals(10, result.size());
            assertEquals("Back In Time 2020’s", result.get(0).title);
            assertEquals(friday, result.get(0).startsAt.toLocalDate());
            assertEquals(LocalTime.of(18, 0), result.get(0).startsAt.toLocalTime());
            assertEquals("Technorizon Anthologie", result.get(2).title);
            assertEquals(friday.plusDays(1), result.get(2).startsAt.toLocalDate());
        }
    }

    @Test public void midnightFinishesOnFollowingDate() throws Exception {
        ProgrammeSchedule schedule = ProgrammeSchedule.from(new StringReader("SATURDAY|20:00|00:00|Furax"));
        LocalDate saturday = LocalDate.of(2026, 12, 5);
        ProgrammeSchedule.Entry slot = schedule.between(saturday, 1).get(0);
        assertEquals(saturday.plusDays(1), slot.endsAt.toLocalDate());
        assertEquals(LocalTime.MIDNIGHT, slot.endsAt.toLocalTime());
    }

    @Test public void ParisTimesStayStableAcrossSummerTimeChange() throws Exception {
        ProgrammeSchedule schedule = ProgrammeSchedule.from(new StringReader("SUNDAY|17:00|20:00|Mix"));
        ProgrammeSchedule.Entry winter = schedule.between(LocalDate.of(2026, 3, 22), 1).get(0);
        ProgrammeSchedule.Entry summer = schedule.between(LocalDate.of(2026, 3, 29), 1).get(0);
        assertEquals(winter.startsAt.toLocalTime(), summer.startsAt.toLocalTime());
        assertEquals(ZoneOffset.ofHours(1), winter.startsAt.getOffset());
        assertEquals(ZoneOffset.ofHours(2), summer.startsAt.getOffset());
    }

    @Test(expected = IOException.class) public void rejectsOverlappingSlots() throws Exception {
        ProgrammeSchedule.from(new StringReader("FRIDAY|22:00|02:00|A\nSATURDAY|01:00|03:00|B"));
    }
}
