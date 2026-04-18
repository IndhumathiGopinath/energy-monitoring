#include <WiFi.h>
#include <HTTPClient.h>
#include "EmonLib.h" // Include Emon Library for Power Calculation

// --- Configuration ---
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "https://your-api-endpoint.com/data"; // Replace with your backend/cloud URL

// Sensor Pins
const int VOLTAGE_SENSOR_PIN = 34;
const int CURRENT_SENSOR_ROOM1 = 35;
const int CURRENT_SENSOR_APPLIANCE1 = 32;

// Thresholds
const float POWER_THRESHOLD = 2000.0; // Watts

EnergyMonitor emon1; 
EnergyMonitor emon2;

void setup() {
  Serial.begin(115200);
  
  // Initialize WiFi
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected");

  // Initialize EmonLib (Calibration values depend on your specific hardware/CT sensors)
  emon1.voltage(VOLTAGE_SENSOR_PIN, 234.26, 1.7); // Voltage: input pin, calibration, phase_shift
  emon1.current(CURRENT_SENSOR_ROOM1, 111.1);     // Current: input pin, calibration
  
  emon2.voltage(VOLTAGE_SENSOR_PIN, 234.26, 1.7);
  emon2.current(CURRENT_SENSOR_APPLIANCE1, 60.6);
}

void loop() {
  // Calculate energy parameters
  emon1.calcVI(20, 2000); 
  emon2.calcVI(20, 2000);

  float realPowerRoom = emon1.realPower;
  float realPowerAppliance = emon2.realPower;
  float supplyVoltage = emon1.Vrms;

  // Print to Serial for debugging
  Serial.printf("Room Power: %.2fW, Appliance Power: %.2fW, Voltage: %.2fV\n", 
                realPowerRoom, realPowerAppliance, supplyVoltage);

  // Send data to Cloud
  if (WiFi.status() == WL_CONNECTED) {
    sendDataToCloud(realPowerRoom, realPowerAppliance, supplyVoltage);
  }

  // Threshold Alert Check
  if (realPowerRoom > POWER_THRESHOLD) {
    triggerAlert("Room 1", realPowerRoom);
  }

  delay(5000); // 5-second sampling rate
}

void sendDataToCloud(float pRoom, float pApp, float volt) {
  HTTPClient http;
  http.begin(serverUrl);
  http.addHeader("Content-Type", "application/json");

  String jsonPayload = "{\"roomId\": \"Room_01\", \"roomPower\": " + String(pRoom) + 
                       ", \"appliancePower\": " + String(pApp) + 
                       ", \"voltage\": " + String(volt) + "}";

  int httpResponseCode = http.POST(jsonPayload);
  
  if (httpResponseCode > 0) {
    Serial.println("Data sent successfully");
  } else {
    Serial.print("Error sending data: ");
    Serial.println(httpResponseCode);
  }
  http.end();
}

void triggerAlert(String location, float consumption) {
  Serial.println("ALERT: Excessive energy consumption at " + location);
  // Implementation for Email/Push notification via services like IFTTT or Pushbullet can go here
}
