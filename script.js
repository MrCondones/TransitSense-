// --- SUPABASE CONFIGURATION ---
// Note: We use the HTTPS URL for the API, not the postgres:// string
const SUPABASE_URL = 'https://ocfsirgcmqwvrquwaceq.supabase.co'; 
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9jZnNpcmdjbXF3dnJxdXdhY2VxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc4OTIwMzgsImV4cCI6MjA4MzQ2ODAzOH0.U_SDwyONglfn0D6hiTi45iO6u6gVyH7kqpSTy2y3VsE'; 


const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


// --- MAPBOX CONFIGURATION ---
mapboxgl.accessToken = 'pk.eyJ1IjoibWlrZTFjMzQiLCJhIjoiY21rMzAzODl2MG8yYjNjbjZjMTB4NmVmZCJ9.ZVQpLAVF9f_9yFMgsLGjgQ';


const nyc = [-74.0060, 40.7128]; 


class CenterControl {
    onAdd(map) {
        this._map = map;
        this._container = document.createElement('div');
        this._container.className = 'mapboxgl-ctrl';
        
        const button = document.createElement('button');
        button.className = 'buttonStyle'; 
        button.textContent = "Center NYC";
        button.type = "button";
        button.onclick = () => {
            map.flyTo({ center: nyc, zoom: 13 });
        };


        this._container.appendChild(button);
        return this._container;
    }


    onRemove() {
        this._container.parentNode.removeChild(this._container);
        this._map = undefined;
    }
}


const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/dark-v11', 
    center: nyc,
    zoom: 11
});


map.addControl(new mapboxgl.NavigationControl(), 'top-right');
map.addControl(new CenterControl(), 'top-center');


// --- DATABASE LOGIC ---


async function loadMarkersFromSupabase() {
    try {
        const { data, error } = await _supabase
            .from('incidents') 
            .select('*');


        if (error) throw error;


        if (data) {
            data.forEach(item => {
                new mapboxgl.Marker({ color: '#ff4d4d' }) 
                    .setLngLat([item.longitude, item.latitude])
                    .setPopup(new mapboxgl.Popup().setHTML(`
                        <div style="color: #333; padding: 5px;">
                            <strong>${item.title || 'Reported Incident'}</strong>
                        </div>
                    `))
                    .addTo(map);
            });
        }
    } catch (err) {
        console.error('Error loading data from Supabase:', err.message);
    }
}


map.on('load', () => {
    loadMarkersFromSupabase();
});