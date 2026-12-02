---
title: Ethics Discarded
tagline: Een moderne 3D-remake van de arcade-klassieker.
order: 1
thumbnail: cover.jpg
video: https://www.youtube.com/watch?v=Hwex7AnjuEc
screenshots: https://picsum.photos/seed/a1/1200/800, https://picsum.photos/seed/a2/1200/800
tags: Unity, C#, 3D, Physics
role: Gameplay Programmer
duration: 5 weken
team: The Unknowns
platform: PC
itch: https://quinvangestel.itch.io/ethics-discarded
---

CHANGE THIS

Asteroids 3D is een moderne remake van de klassieke arcade game. Het doel was om physics-based movement te combineren met een minimalistische sci-fi stijl.

Door veel te playtesten vond ik de juiste balans tussen thrust, rotatiesnelheid en kogelsnelheid. Ik leerde werken met ScriptableObjects voor balancing en object pooling voor betere performance.

## Movement System

De speler beweegt met thrust en rotatie, net als in de arcade-versie. Alles werkt met physics forces, waardoor je natuurlijk momentum krijgt.

![Movement](https://picsum.photos/seed/e1/1200/800)

```csharp
void Update()
{
    if (Input.GetKey(KeyCode.W))
        rb.AddForce(transform.up * thrust);

    float rotate = Input.GetAxis("Horizontal");
    rb.MoveRotation(rb.rotation - rotate * rotateSpeed * Time.deltaTime);
}
```

## Asteroid Spawner

Asteroïden spawnen buiten beeld in willekeurige groottes. Grote asteroïden splitsen in kleinere stukken als je ze raakt.

![Spawner](https://picsum.photos/seed/e2/1200/800)

```csharp
void SpawnAsteroid()
{
    Vector3 pos = Random.onUnitSphere * spawnRadius;
    float size = Random.Range(0.5f, 2.5f);

    GameObject ast = Instantiate(asteroidPrefab, pos, Random.rotation);
    ast.transform.localScale = Vector3.one * size;
}
```