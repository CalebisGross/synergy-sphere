import { DataLayer } from './DataLayer'
import { ConnectivityLayer } from './ConnectivityLayer'
import { useLayerStore } from '../../store/layerStore'

export function LayerManager() {
    const isLayerActive = useLayerStore(state => state.isLayerActive)

    return (
        <group>
            {/* Energy Grid & Global Data */}
            {isLayerActive('energy-grid') && (
                <>
                    <DataLayer />
                    <ConnectivityLayer />
                </>
            )}

            {/* Human Needs (Placeholder for now, could act as a filter on DataLayer) */}
            {isLayerActive('human-needs') && (
                <group>
                    {/* In future: Heatmap of happiness/needs */}
                </group>
            )}
        </group>
    )
}
