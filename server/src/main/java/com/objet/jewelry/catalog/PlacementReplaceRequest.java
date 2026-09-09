package com.objet.jewelry.catalog;

import jakarta.validation.constraints.NotNull;
import java.util.List;

public record PlacementReplaceRequest(@NotNull List<PlacementEntry> items) {
}
