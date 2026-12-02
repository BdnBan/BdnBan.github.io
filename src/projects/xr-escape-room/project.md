---
title: XR Escape Room
tagline: Een VR escape room met physics-puzzels.
order: 2
thumbnail: https://picsum.photos/seed/xr/1200/600
video: https://youtu.be/dQw4w9WgXcQ
screenshots: https://picsum.photos/seed/xr1/1200/800, https://picsum.photos/seed/xr2/1200/800, https://picsum.photos/seed/xr3/1200/800
tags: Unity, XR Interaction Toolkit, VR, Hand Tracking
role: XR Interaction Designer
duration: 3 weken
team: 4 developers, 2 artists
platform: Meta Quest 3
github: https://github.com/
---

Een escape room voor de Meta Quest 3, gebouwd met Unity's XR Interaction Toolkit. Elke puzzel kan op meerdere manieren worden opgelost.

Ik onderzocht hoe je objecten natuurlijk laat aanvoelen als je ze oppakt en gooit, zodat spelers vergeten dat ze een controller vasthouden.

## Grab Interaction

Kleine objecten gebruiken een precision grab, grote objecten een velocity-based grab. Bij het loslaten nemen we de snelheid van de hand mee, zodat gooien realistisch voelt.

![Grab](https://placehold.co/600x400?text=Grab)

```csharp
public void OnSelectExited(SelectExitEventArgs args)
{
    rb.isKinematic = false;
    rb.linearVelocity = handVelocity.Average();
}
```