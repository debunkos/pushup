package __PKG__;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Liefert den Näherungssensor (oben am Display) an die App: "change" mit near/distance. */
@CapacitorPlugin(name = "Proximity")
public class ProximityPlugin extends Plugin implements SensorEventListener {
    private SensorManager sm;
    private Sensor sensor;
    private boolean running = false;

    @Override
    public void load() {
        sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        if (sm != null) sensor = sm.getDefaultSensor(Sensor.TYPE_PROXIMITY);
    }

    @PluginMethod
    public void info(PluginCall call) {
        JSObject r = new JSObject();
        r.put("available", sensor != null);
        if (sensor != null) {
            r.put("maxRange", (double) sensor.getMaximumRange());
            r.put("name", sensor.getName());
        }
        call.resolve(r);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (sensor == null) { call.reject("no proximity sensor"); return; }
        if (!running) { sm.registerListener(this, sensor, SensorManager.SENSOR_DELAY_FASTEST); running = true; }
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (running) { sm.unregisterListener(this); running = false; }
        call.resolve();
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        float d = e.values[0], max = sensor.getMaximumRange();
        JSObject r = new JSObject();
        r.put("distance", (double) d);
        r.put("maxRange", (double) max);
        r.put("near", d < Math.min(max, 5f));
        notifyListeners("change", r);
    }

    @Override
    public void onAccuracyChanged(Sensor s, int accuracy) {}

    @Override
    protected void handleOnPause() {
        if (running && sm != null) sm.unregisterListener(this);
        super.handleOnPause();
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (running && sm != null) sm.registerListener(this, sensor, SensorManager.SENSOR_DELAY_FASTEST);
    }
}
