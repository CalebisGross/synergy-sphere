import { DataLayer } from './DataLayer'
import { ConnectivityLayer } from './ConnectivityLayer'
import { HumanNeedsLayer } from './HumanNeedsLayer'
import { EcologyLayer } from './EcologyLayer'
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

            {/* Human Needs Heatmap */}
            {isLayerActive('human-needs') && (
                <HumanNeedsLayer />
            )}

            {/* Ecological Impact (Biomes layer) */}
            {isLayerActive('biomes') && (
                <EcologyLayer />
            )}
        </group>
    )
}
