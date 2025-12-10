export function Attribution() {
  return (
    <div className="absolute bottom-4 left-4 text-[9px] text-white/30 font-mono z-10 pointer-events-auto">
      <div className="mb-1">Data Sources:</div>
      <div>
        <a
          href="https://datasets.wri.org/datasets/global-power-plant-database"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white/60 underline"
        >
          WRI Global Power Plant Database
        </a>
        {' '}(CC BY 4.0)
      </div>
      <div>
        <a
          href="https://simplemaps.com/data/world-cities"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-white/60 underline"
        >
          SimpleMaps World Cities
        </a>
        {' '}(MIT)
      </div>
    </div>
  )
}
