uniform float uTime;

uniform float uBigWavesSpeed;
uniform vec2 uBigWavesFrequency;
uniform float uBigWavesElevation;

uniform float uSmallWavesSpeed;
uniform float uSmallWavesFrequency;
uniform float uSmallWavesElevation;
uniform float uSmallWavesIterations;

varying float vElevation;

#include ../includes/perlinClassic3D.glsl

void main() 
{
    vec4 modelPosition = modelMatrix * vec4(position, 1.0);

    float elevation = sin(modelPosition.x * uBigWavesFrequency.x + uTime * uBigWavesSpeed) * 
                      sin(modelPosition.z * uBigWavesFrequency.y + uTime * uBigWavesSpeed) * 
                      uBigWavesElevation;

    

    for (float i = 1.0; i <= uSmallWavesIterations; i++)
    {
        elevation -= abs(cnoise(vec3(modelPosition.xz * uSmallWavesFrequency * i, uTime * uSmallWavesSpeed)) * uSmallWavesElevation / i);
    }

    modelPosition.y += elevation;
    
    vec4 viewPosition = viewMatrix * modelPosition;
    vec4 projectedPosition = projectionMatrix * viewPosition;

    gl_Position = projectedPosition;

    // Varying
    vElevation = elevation;
}
