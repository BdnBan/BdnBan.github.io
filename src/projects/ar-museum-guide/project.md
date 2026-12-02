---
title: AR Museum Guide
tagline: Kunstwerken komen tot leven op je telefoon.
order: 3
thumbnail: https://picsum.photos/seed/armuseum/1200/600
screenshots: https://picsum.photos/seed/arm1/1200/800, https://picsum.photos/seed/arm2/1200/800
tags: Unity, AR Foundation, Mobile, Image Tracking
role: AR Developer
duration: 3 weken
team: Duo
platform: Android & iOS
---

Richt je telefoon op een schilderij en er verschijnen 3D-modellen, animaties en extra informatie. Gemaakt met AR Foundation en image tracking.

## Image Tracking

Zodra een kunstwerk wordt herkend, plaatst de app de juiste content precies op het schilderij. De content blijft stabiel staan, ook als je beweegt.

```csharp
void OnTrackedImagesChanged(ARTrackedImagesChangedEventArgs args)
{
    foreach (var trackedImage in args.added)
    {
        SpawnContent(trackedImage.referenceImage.name, trackedImage.transform);
    }
}
```