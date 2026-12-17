# CGI Lab — Perfume Product Film POC

Изолированный эксперимент Reels Fabrik. Не изменяет действующие production-настройки, Remotion workflow или существующие направления.

## Сцена
6 секунд / 144 кадра / 24 FPS / 540×960.
Фотореалистичный предметный CGI: оптическое стекло, янтарная жидкость, металлическая крышка, лаковая чёрная сцена, студийные area lights, Cycles path tracing и denoising.

## Запуск
GitHub Actions workflow: CGI Lab — Perfume Product Film POC.
Ветка: cgi-lab/perfume-ad-poc.
Рендер: Blender headless, CPU-only на GitHub-hosted runner. Это быстрый proof of concept, не финальный production quality.

## Ограничения
CPU-рендер на GitHub Actions — тест визуального подхода, а не оценка возможностей локальной GPU-станции или Unreal Engine. Время рендера и качество нужно измерить на реальном запуске. Звук в первой версии не включён.
