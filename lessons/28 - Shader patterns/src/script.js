import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'lil-gui'
import testVertexShader from './shaders/test/vertex.glsl'
import testFragmentShader from './shaders/test/fragment.glsl'

/**
 * Base
 */
// Debug
const gui = new GUI( { closeFolders: true })

// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Test mesh
 */
// Geometry
const geometry = new THREE.PlaneGeometry(1, 1, 32, 32)

// Patterns 
const patternCount = 50

// Colors
const colorSettings = {
    useGradient: true
}

// Material
const material = new THREE.ShaderMaterial({
    vertexShader: testVertexShader,
    fragmentShader: testFragmentShader,
    side: THREE.DoubleSide,
    uniforms:
    {
        uPattern: { value: Math.floor(Math.random() * patternCount) + 1 },
        uUseGradient: { value: colorSettings.useGradient ? 1 : 0 }
    }
})

// Pattern selector
const patternOptions = {}
for(let i = 1; i <= patternCount; i++)
{
    patternOptions[`Pattern ${i}`] = i
}

const patternFolder = gui.addFolder('Pattern')

const patternController = patternFolder
    .add(material.uniforms.uPattern, 'value', patternOptions)
    .name('Pattern selected')

// Color selector
const colorFolder = gui.addFolder('Colors')

colorFolder
    .add(colorSettings, 'useGradient')
    .name('UV gradient')
    .onChange((value) =>
    {
        material.uniforms.uUseGradient.value = value ? 1 : 0
    })

// Mesh
const mesh = new THREE.Mesh(geometry, material)
scene.add(mesh)

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    // Update sizes
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    // Update camera
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    // Update renderer
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
// Base camera
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(0.25, - 0.25, 1)
scene.add(camera)

// Controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

/**
 * Pattern animation
 */
const animation = {
    rotate: true,
    rotationSpeed: 1.0,
    autoPlay: true,
    autoPlayInterval: 2
}

const patternAnimationFolder = gui.addFolder('Pattern animation')

patternAnimationFolder
    .add(animation, 'rotate')
    .name('Rotate')

patternAnimationFolder
    .add(animation, 'rotationSpeed')
    .min(0)
    .max(3)
    .step(0.01)
    .name('Rotation speed')

patternAnimationFolder
    .add(animation, 'autoPlay')
    .name('Auto play')

const nextPattern = () =>
{
    const uPattern = material.uniforms.uPattern
    uPattern.value = (uPattern.value % patternCount) + 1
    patternController.updateDisplay()
}

// Number of half turns since the plane was first seen from the side
// (changes every time the plane passes edge-on: PI/2, 3PI/2, 5PI/2...)
const getHalfTurn = () => Math.floor((mesh.rotation.y - Math.PI / 2) / Math.PI)

/**
 * Animate
 */
const clock = new THREE.Clock()
let previousTime = 0
let autoPlayTimer = 0
let previousHalfTurn = getHalfTurn()

const tick = () =>
{
    // Time
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - previousTime
    previousTime = elapsedTime

    // Rotate mesh
    if(animation.rotate)
    {
        mesh.rotation.y += deltaTime * animation.rotationSpeed
    }

    // Auto play patterns
    const halfTurn = getHalfTurn()
    const isRotating = animation.rotate && animation.rotationSpeed > 0

    if(animation.autoPlay)
    {
        if(isRotating)
        {
            // Rotating: switch when the plane is edge-on (pattern change is hidden)
            if(halfTurn !== previousHalfTurn)
            {
                nextPattern()
            }

            autoPlayTimer = 0
        }
        else
        {
            // Not rotating: switch every few seconds
            autoPlayTimer += deltaTime

            if(autoPlayTimer >= animation.autoPlayInterval)
            {
                nextPattern()
                autoPlayTimer = 0
            }
        }
    }

    previousHalfTurn = halfTurn

    // Update controls
    controls.update()

    // Render
    renderer.render(scene, camera)

    // Call tick again on the next frame
    window.requestAnimationFrame(tick)
}

tick()
