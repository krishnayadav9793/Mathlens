/**
 * MathLens — Comprehensive Module Documentation Data (Modules 01 - 18)
 * 
 * Provides mathematically accurate, beginner-accessible structured documentation
 * for every interactive module in MathLens:
 *  - Concept (What Is This?)
 *  - Why We Need It
 *  - How It Works (Numbered steps)
 *  - Formula & Symbol Definitions
 *  - Worked Numerical Example
 *  - What to Observe
 *  - Real-World Applications
 *  - Key Takeaways
 */

export const MODULE_DOCUMENTATION = {
  1: {
    stepNumber: 1,
    code: '01',
    title: 'From Pixels to Matrices',
    category: 'Pixel & Matrix',
    oneLiner: 'Every digital image is stored as a 2D numerical matrix of pixel light intensities.',
    formula: 'I(x, y) \\in [0, 255] \\subset \\mathbb{Z}',
    formulaDisplay: 'I(x, y) ∈ [0, 255] ⊂ ℤ',
    whatIsThis:
      'Digital images are not continuous paintings; they are discrete 2D rectangular grids of numbers called matrices. In an 8-bit grayscale image, each matrix entry corresponds to a single picture element (pixel). Its integer value represents how much light is emitted or reflected at that exact spatial location.',
    whyNeedIt:
      'Computers and graphic processors cannot manipulate visual feelings or optical waves directly—they only understand numbers. Converting an image into a numerical matrix enables computers to store, analyze, compress, and alter visual information using linear algebra.',
    howItWorks: [
      {
        step: 1,
        title: 'Spatial Discretization',
        description: 'A physical scene is divided into a grid of tiny square picture elements (H rows by W columns).'
      },
      {
        step: 2,
        title: 'Intensity Quantization',
        description: 'The light intensity captured at each grid cell is converted into an 8-bit integer between 0 and 255.'
      },
      {
        step: 3,
        title: 'Matrix Storage',
        description: 'The numbers are stored in row-major order as a 2D array matrix A of size H × W.'
      },
      {
        step: 4,
        title: 'Display Reconstruction',
        description: 'Your screen reads matrix A and illuminates display sub-pixels proportionately to each numerical value.'
      }
    ],
    symbols: [
      { symbol: 'I(x, y)', name: 'Pixel Intensity', meaning: 'The brightness value at column x and row y.' },
      { symbol: '[0, 255]', name: 'Dynamic Range', meaning: 'Standard 8-bit unsigned integer depth (2⁸ = 256 discrete levels).' },
      { symbol: '0', name: 'Black Bound', meaning: 'Total absence of emitted light (pure black).' },
      { symbol: '255', name: 'White Bound', meaning: 'Maximum sensor saturation / full brightness (pure white).' },
      { symbol: 'ℤ', name: 'Integers', meaning: 'The mathematical set of discrete whole numbers.' }
    ],
    workedExample: {
      title: '2×2 Grayscale Image Matrix',
      input: 'A miniature 2×2 grayscale matrix A with four distinct tone values:',
      matrixDisplay: [
        [0, 85],
        [170, 255]
      ],
      calculation:
        'A[0,0] = 0 (Pure Black, 0% light)\nA[0,1] = 85 (Dark Charcoal, 33% light)\nA[1,0] = 170 (Medium Gray, 67% light)\nA[1,1] = 255 (Pure White, 100% light)',
      output: 'The monitor displays four square pixels transitioning smoothly from pitch black to brilliant white.'
    },
    observations: [
      'Hover over any number in the matrix to see the corresponding pixel light up on the digital canvas.',
      'Notice that 0 corresponds to pitch black, 255 corresponds to pure white, and intermediate values form smooth gray steps.',
      'A digital image is strictly a rectangular array of integers.'
    ],
    applications: [
      { name: 'Digital Camera Sensors (CMOS/CCD)', desc: 'Photodiodes collect photons and convert them into 2D voltage matrices.' },
      { name: 'Medical Radiography (DICOM)', desc: 'X-ray and CT scanners record tissue density matrices for diagnostic viewing.' },
      { name: 'Computer Vision & Deep Learning', desc: 'Convolutional neural networks consume images directly as 2D/3D numerical tensors.' }
    ],
    keyTakeaways: [
      'An image is mathematically identical to a 2D numerical matrix.',
      'In standard 8-bit images, intensity ranges from 0 (off / black) to 255 (maximum / white).',
      'All image processing operations (filters, edits, recognition) are linear algebraic computations on matrix elements.'
    ]
  },

  2: {
    stepNumber: 2,
    code: '02',
    title: 'Change Individual Matrix Elements',
    category: 'Pixel & Matrix',
    oneLiner: 'Directly modify matrix values to observe instant real-time changes in the image.',
    formula: 'A[i, j] \\leftarrow v, \\quad v \\in [0, 255]',
    formulaDisplay: 'A[i, j] ← v,  v ∈ [0, 255]',
    whatIsThis:
      'Matrix cell editing demonstrates that an image is mutable computational state. By modifying a single element A[i, j] at row i and column j, the pixel at that exact coordinate immediately updates its brightness on the screen.',
    whyNeedIt:
      'Understanding cell mutation is essential for pixel-level editing, targeted retouching, artifact removal, watermarking, and understanding how memory buffers work in graphics hardware.',
    howItWorks: [
      {
        step: 1,
        title: 'Coordinate Selection',
        description: 'Select row index i and column index j within the bounds 0 ≤ i < H and 0 ≤ j < W.'
      },
      {
        step: 2,
        title: 'Value Validation',
        description: 'Verify that the new value v satisfies the 8-bit constraint: 0 ≤ v ≤ 255.'
      },
      {
        step: 3,
        title: 'Memory Mutation',
        description: 'Update the memory address for matrix element A[i, j] to hold the new integer v.'
      },
      {
        step: 4,
        title: 'Canvas Re-render',
        description: 'The graphics pipeline reads the updated buffer and re-draws the corresponding pixel.'
      }
    ],
    symbols: [
      { symbol: 'A[i, j]', name: 'Matrix Element', meaning: 'Entry at row i and column j in matrix A.' },
      { symbol: '←', name: 'Assignment', meaning: 'Replaces the existing memory value with a new scalar value.' },
      { symbol: 'v', name: 'New Intensity', meaning: 'The new integer brightness level written to the cell.' }
    ],
    workedExample: {
      title: 'Changing the Center Pixel',
      input: 'A 3×3 matrix initialized completely to 0 (all black):',
      matrixDisplay: [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
      ],
      calculation: 'Assign center coordinate A[1, 1] ← 255:\nResulting matrix has A[1, 1] = 255 while all other entries remain 0.',
      output: 'A single brilliant white pixel appears in the dead center of a pitch black canvas.'
    },
    observations: [
      'Type or click any cell to edit its value and watch the canvas respond instantaneously without lag.',
      'Values below 0 or above 255 are automatically clamped to maintain valid 8-bit pixel levels.',
      'Local edits only affect their respective coordinates—surrounding matrix entries stay untouched.'
    ],
    applications: [
      { name: 'Dead Pixel Correction', desc: 'Camera firmware replaces defective sensor pixels by interpolating neighbouring cell values.' },
      { name: 'Pixel Art & Digital Illustration', desc: 'Sprite editors and raster illustration tools mutate individual pixel coordinates.' },
      { name: 'Steganography & Watermarking', desc: 'Encoding secret binary data into the least significant bits of selected image matrix cells.' }
    ],
    keyTakeaways: [
      'Digital images are mutable 2D memory arrays.',
      'Changing one matrix number alters only one pixel on the screen.',
      'Any complex visual filter is simply a series of coordinated matrix element updates.'
    ]
  },

  3: {
    stepNumber: 3,
    code: '03',
    title: 'Scalar Multiplication & Brightness',
    category: 'Pixel & Matrix',
    oneLiner: 'Multiply every matrix element by a single scalar factor to brighten or darken the image.',
    formula: 'A\' = \\text{clamp}(k \\cdot A, 0, 255) = \\min(255, \\max(0, k \\cdot A))',
    formulaDisplay: 'A\' = clamp(k · A, 0, 255)',
    whatIsThis:
      'Scalar multiplication in linear algebra means multiplying every single element in a matrix by a single real number k. In image processing, this operation corresponds exactly to adjusting exposure and brightness: k > 1 brightens the image, 0 < k < 1 darkens it, and k = 0 turns the entire image black.',
    whyNeedIt:
      'Scalar multiplication is the fundamental mathematical tool for adjusting photographic exposure, digital camera ISO sensitivity, display backlighting, and contrast normalization.',
    howItWorks: [
      {
        step: 1,
        title: 'Choose Scalar Factor',
        description: 'Select a scalar multiplier k (e.g. k = 1.5 to brighten by 50%, or k = 0.5 to dim by 50%).'
      },
      {
        step: 2,
        title: 'Element-by-Element Multiplication',
        description: 'Compute a\'_{ij} = k × a_{ij} for every row i and column j across the entire matrix.'
      },
      {
        step: 3,
        title: 'Range Clamping',
        description: 'If a calculated value exceeds 255, clamp it to 255 to prevent integer overflow.'
      },
      {
        step: 4,
        title: 'Display New Image',
        description: 'Render the new matrix A\' with scaled brightness values.'
      }
    ],
    symbols: [
      { symbol: 'k', name: 'Scalar Multiplier', meaning: 'The scaling factor applied uniformly across all elements.' },
      { symbol: 'A', name: 'Original Matrix', meaning: 'The baseline image matrix before brightness adjustment.' },
      { symbol: 'A\'', name: 'Resulting Matrix', meaning: 'The scaled image matrix after scalar multiplication.' },
      { symbol: 'clamp(x, 0, 255)', name: 'Saturation Clamp', meaning: 'Restricts numerical results to valid 8-bit boundaries [0, 255].' }
    ],
    workedExample: {
      title: 'Scaling a 2×2 Matrix by k = 1.5',
      input: 'Matrix A with values [[40, 100], [180, 220]] scaled by k = 1.5:',
      matrixDisplay: [
        [40, 100],
        [180, 220]
      ],
      calculation:
        'A\'[0, 0] = round(1.5 × 40) = 60\n' +
        'A\'[0, 1] = round(1.5 × 100) = 150\n' +
        'A\'[1, 0] = round(1.5 × 180) = 270 → clamp to 255\n' +
        'A\'[1, 1] = round(1.5 × 220) = 330 → clamp to 255',
      output: 'Dark pixels become lighter, while bright pixels saturate cleanly at the maximum 255 boundary.'
    },
    observations: [
      'Dragging the slider k > 1.0 brightens all non-zero pixels proportionally.',
      'Dragging k < 1.0 dims the entire image toward black.',
      'When k = 0, every cell becomes 0 (complete darkness). When k · a_ij > 255, the pixel clamps to 255 (blown-out highlights).'
    ],
    applications: [
      { name: 'Exposure Compensation in Cameras', desc: 'Digital sensor gain adjustment when taking photos in low light.' },
      { name: 'Night-Vision Enhancement', desc: 'Amplifying faint infrared light signals by multiplying pixel matrices by a gain scalar.' },
      { name: 'Display Brightness Sliders', desc: 'Smartphones and monitors adjust brightness via hardware/software scalar scaling.' }
    ],
    keyTakeaways: [
      'Scalar multiplication scales every number in a matrix by the exact same multiplier k.',
      'k > 1 amplifies brightness; 0 < k < 1 diminishes brightness; k = 0 results in total darkness.',
      'Values exceeding 255 must be clamped to avoid integer overflow and highlight distortion.'
    ]
  },

  4: {
    stepNumber: 4,
    code: '04',
    title: 'Single RGB Pixel as a 3D Vector',
    category: 'Pixel & Matrix',
    oneLiner: 'Represent any color pixel as a 3D column vector [R, G, B]ᵀ in Euclidean color space.',
    formula: '\\vec{p} = [R, G, B]^T \\in [0, 255]^3 \\subset \\mathbb{R}^3',
    formulaDisplay: 'p = [R, G, B]ᵀ ∈ ℝ³',
    whatIsThis:
      'Human vision perceives color through three cone photoreceptors sensitive to red, green, and blue light. In computer science and linear algebra, every color pixel is modeled as a 3D vector p = [R, G, B]ᵀ located inside an RGB color cube ranging from [0, 0, 0]ᵀ (Black) to [255, 255, 255]ᵀ (White).',
    whyNeedIt:
      'Treating colors as vectors allows us to use vector addition (additive color mixing), vector distance (perceptual color differences), and dot products (color matching and chroma-keying).',
    howItWorks: [
      {
        step: 1,
        title: 'Decompose Light Channels',
        description: 'Measure the amount of Red, Green, and Blue light present at that point.'
      },
      {
        step: 2,
        title: 'Form Column Vector',
        description: 'Stack the three intensities into a 3×1 column vector p = [R, G, B]ᵀ.'
      },
      {
        step: 3,
        title: 'Position in Color Space',
        description: 'Plot the vector as a point inside the 3D RGB color cube [0, 255]³.'
      },
      {
        step: 4,
        title: 'Additive Synthesis',
        description: 'Physical display pixels turn on red, green, and blue LEDs to synthesize the perceived color.'
      }
    ],
    symbols: [
      { symbol: 'p', name: 'Color Vector', meaning: 'A 3-dimensional column vector representing one pixel\'s color.' },
      { symbol: 'R', name: 'Red Component', meaning: 'Red light intensity scalar ∈ [0, 255].' },
      { symbol: 'G', name: 'Green Component', meaning: 'Green light intensity scalar ∈ [0, 255].' },
      { symbol: 'B', name: 'Blue Component', meaning: 'Blue light intensity scalar ∈ [0, 255].' },
      { symbol: 'ℝ³', name: '3D Vector Space', meaning: 'Three-dimensional real Euclidean vector space.' }
    ],
    workedExample: {
      title: 'Mixing Primary Components to Form Yellow',
      input: 'Setting Red = 255, Green = 255, Blue = 0:',
      matrixDisplay: [
        [255],
        [255],
        [0]
      ],
      calculation:
        'p = 255 · [1, 0, 0]ᵀ (pure red basis) + 255 · [0, 1, 0]ᵀ (pure green basis) + 0 · [0, 0, 1]ᵀ\n' +
        'Vector addition: [255, 0, 0]ᵀ + [0, 255, 0]ᵀ = [255, 255, 0]ᵀ',
      output: 'The human eye perceives the additive combination of full red and full green light as pure vibrant yellow.'
    },
    observations: [
      'When R = G = B, the vector lies along the main diagonal of the color cube, producing pure grayscale tones.',
      '[255, 0, 0]ᵀ is pure red, [0, 255, 0]ᵀ is pure green, and [0, 0, 255]ᵀ is pure blue.',
      'Vector addition of lights is additive: Red + Green = Yellow, Green + Blue = Cyan, Red + Blue = Magenta.'
    ],
    applications: [
      { name: 'Chroma-Key Green Screen Subtraction', desc: 'Isolating studio actors by calculating vector distance from pure green [0, 255, 0]ᵀ.' },
      { name: 'Color Palette Quantization', desc: 'Grouping similar color vectors using k-means clustering in 3D Euclidean space.' },
      { name: 'OLED / Micro-LED Display Engineering', desc: 'Calibrating individual sub-pixel voltage to synthesize target color coordinates.' }
    ],
    keyTakeaways: [
      'A single color pixel is a 3-dimensional vector [R, G, B]ᵀ.',
      'The RGB color model is additive: combining lights increases intensity toward white [255, 255, 255]ᵀ.',
      'Color differences can be computed mathematically using the Euclidean distance between two vectors.'
    ]
  },

  5: {
    stepNumber: 5,
    code: '05',
    title: 'RGB Channel Matrices Decomposition',
    category: 'Pixel & Matrix',
    oneLiner: 'Decompose a full-color image into three independent 2D matrices: Red, Green, and Blue.',
    formula: '\\mathcal{I} = (M_R, M_G, M_B) \\in \\mathbb{R}^{H \\times W \\times 3}',
    formulaDisplay: 'I = {M_R, M_G, M_B} ∈ ℝᴴˣᵂˣ³',
    whatIsThis:
      'While humans see a single unified color photograph, computers store it as a 3D tensor consisting of three separate 2D matrices: M_R (the Red channel), M_G (the Green channel), and M_B (the Blue channel). Each channel matrix is an H × W grayscale array recording the intensity of that specific primary wavelength.',
    whyNeedIt:
      'Separating channels allows algorithms to process colors independently—such as enhancing red contrast in astronomy, reducing blue haze in landscape photography, or compressing green with higher precision because the human eye is most sensitive to green.',
    howItWorks: [
      {
        step: 1,
        title: 'Tensor Slicing',
        description: 'Slice the full 3D tensor I along its color depth dimension into three 2D slices.'
      },
      {
        step: 2,
        title: 'Channel Isolation',
        description: 'M_R isolates red photon counts, M_G isolates green, and M_B isolates blue.'
      },
      {
        step: 3,
        title: 'Independent Processing',
        description: 'Apply linear algebraic operations (filtering, contrast, thresholding) to any channel separately.'
      },
      {
        step: 4,
        title: 'Tensor Stacking',
        description: 'Re-combine the three modified 2D matrices back into an H × W × 3 tensor for display.'
      }
    ],
    symbols: [
      { symbol: 'I', name: 'Color Image Tensor', meaning: '3D numerical array of dimensions Height × Width × 3 Channels.' },
      { symbol: 'M_R', name: 'Red Channel Matrix', meaning: '2D matrix of red light intensities (H × W).' },
      { symbol: 'M_G', name: 'Green Channel Matrix', meaning: '2D matrix of green light intensities (H × W).' },
      { symbol: 'M_B', name: 'Blue Channel Matrix', meaning: '2D matrix of blue light intensities (H × W).' }
    ],
    workedExample: {
      title: 'Decomposing a 2×2 Cyan & Red Image',
      input: 'Top row is pure Cyan [0, 255, 255], Bottom row is pure Red [255, 0, 0]:',
      matrixDisplay: [
        ['Cyan', 'Cyan'],
        ['Red', 'Red']
      ],
      calculation:
        'Red Matrix M_R   = [[0, 0], [255, 255]]\n' +
        'Green Matrix M_G = [[255, 255], [0, 0]]\n' +
        'Blue Matrix M_B  = [[255, 255], [0, 0]]',
      output: 'Viewing M_R shows pure black on top and bright white on bottom, completely decoupling the color bands.'
    },
    observations: [
      'Inspecting any single channel reveals a pure monochrome grayscale image.',
      'A yellow object appears bright in both the Red matrix and the Green matrix, but completely dark in the Blue matrix.',
      'Stacking the three 2D matrices back together reconstructs the original full-color image.'
    ],
    applications: [
      { name: 'JPEG Image Compression', desc: 'Separating brightness from color channels to compress color data more aggressively without visual loss.' },
      { name: 'Satellite Multispectral Remote Sensing', desc: 'Landsat satellites capture Earth in 11 separate wavelength matrices (visible, near-infrared, thermal).' },
      { name: 'CMYK Printing Separation', desc: 'Splitting color files into Cyan, Magenta, Yellow, and Key plates for commercial printing presses.' }
    ],
    keyTakeaways: [
      'A color image is a 3D tensor composed of three 2D matrices (Red, Green, Blue).',
      'Each channel matrix is an independent 2D grayscale array of numbers.',
      'Modern image compression and computer vision process channels independently.'
    ]
  },

  6: {
    stepNumber: 6,
    code: '06',
    title: 'Multi-Channel Scalar Operations',
    category: 'Pixel & Matrix',
    oneLiner: 'Scale individual RGB channels with independent multipliers to perform color grading and white balance.',
    formula: 'R\' = \\text{clamp}(k_R R), \\quad G\' = \\text{clamp}(k_G G), \\quad B\' = \\text{clamp}(k_B B)',
    formulaDisplay: 'R\' = k_R · R,  G\' = k_G · G,  B\' = k_B · B',
    whatIsThis:
      'Rather than multiplying all pixels by the same scalar (which only affects overall brightness), multi-channel scalar operations apply distinct scalar multipliers k_R, k_G, and k_B to the respective Red, Green, and Blue matrices. This transforms the color balance, temperature, and tint of the image.',
    whyNeedIt:
      'Cameras take photos under varied lighting conditions (fluorescent light, tungsten light, sunlight, shade). Multi-channel scaling is the exact mathematical algorithm used to correct color casts (White Balance) and create artistic photographic filters.',
    howItWorks: [
      {
        step: 1,
        title: 'Specify Per-Channel Scalars',
        description: 'Choose scaling factors: k_R for red, k_G for green, and k_B for blue.'
      },
      {
        step: 2,
        title: 'Parallel Matrix Scaling',
        description: 'Multiply M_R by k_R, M_G by k_G, and M_B by k_B.'
      },
      {
        step: 3,
        title: 'Independent Clamping',
        description: 'Clamp each channel independently between 0 and 255.'
      },
      {
        step: 4,
        title: 'Recombine Tensors',
        description: 'Merge the transformed matrices back into a composite color image.'
      }
    ],
    symbols: [
      { symbol: 'k_R', name: 'Red Gain', meaning: 'Scalar multiplier applied to the red channel matrix.' },
      { symbol: 'k_G', name: 'Green Gain', meaning: 'Scalar multiplier applied to the green channel matrix.' },
      { symbol: 'k_B', name: 'Blue Gain', meaning: 'Scalar multiplier applied to the blue channel matrix.' }
    ],
    workedExample: {
      title: 'Warm Sunlight Filter (Golden Hour Tint)',
      input: 'Neutral gray pixel p = [100, 100, 100]ᵀ with gains k_R = 1.3, k_G = 1.1, k_B = 0.7:',
      matrixDisplay: [
        [100],
        [100],
        [100]
      ],
      calculation:
        'R\' = round(1.3 × 100) = 130\n' +
        'G\' = round(1.1 × 100) = 110\n' +
        'B\' = round(0.7 × 100) = 70\n' +
        'New pixel vector p\' = [130, 110, 70]ᵀ',
      output: 'The neutral gray pixel transforms into a warm, sunset golden-amber tone.'
    },
    observations: [
      'Boosting k_R while lowering k_B warms the entire image (sunset / candlelight effect).',
      'Boosting k_B while lowering k_R cools the image (twilight / winter effect).',
      'Setting any single scalar to 0 completely extinguishes that primary color across the entire image.'
    ],
    applications: [
      { name: 'Auto White Balance (AWB)', desc: 'Camera image signal processors adjust k_R and k_B so that neutral gray objects appear truly neutral.' },
      { name: 'Cinematic Color Grading (LUTs)', desc: 'Hollywood film colorists apply diagonal gain matrices to establish atmospheric mood.' },
      { name: 'Night Shift & Blue Light Filters', desc: 'Smartphones decrease k_B at night to reduce eye strain and melatonin disruption.' }
    ],
    keyTakeaways: [
      'Independent scalar multiplication across channels controls color tint and balance.',
      'Warm tones boost red/green while reducing blue; cool tones boost blue while attenuating red.',
      'Auto white balance is simply automated diagonal matrix scaling on image channels.'
    ]
  },

  7: {
    stepNumber: 7,
    code: '07',
    title: '2D Coordinate Geometric Transformations',
    category: 'Transformations',
    oneLiner: 'Transform pixel 2D coordinates using 2×2 linear matrices: rotation, scaling, reflection, and shear.',
    formula: '\\begin{bmatrix} x\' \\\\ y\' \\end{bmatrix} = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix}',
    formulaDisplay: 'X\' = A · X  (A ∈ ℝ²ˣ²)',
    whatIsThis:
      'Geometric image transformations manipulate where pixels are located in space rather than altering their intensity. By multiplying every coordinate vector [x, y]ᵀ by a 2×2 transformation matrix A = [[a, b], [c, d]], we can rotate, stretch, compress, reflect, and shear the entire image on the 2D Cartesian plane.',
    whyNeedIt:
      'Computer graphics, autonomous vehicle vision systems, and aerial map alignments constantly need to rotate, reorient, and rectify camera perspectives using 2×2 and 3×3 transformation matrices.',
    howItWorks: [
      {
        step: 1,
        title: 'Extract Coordinate Vector',
        description: 'Represent each pixel location as a 2D column vector X = [x, y]ᵀ.'
      },
      {
        step: 2,
        title: 'Construct Matrix A',
        description: 'Choose matrix coefficients for the desired geometry (e.g. rotation matrix R(θ) = [[cos θ, -sin θ], [sin θ, cos θ]]).'
      },
      {
        step: 3,
        title: 'Matrix-Vector Product',
        description: 'Compute x\' = a·x + b·y and y\' = c·x + d·y.'
      },
      {
        step: 4,
        title: 'Resample Image Canvas',
        description: 'Place pixel colors at the calculated transformed coordinates [x\', y\']ᵀ.'
      }
    ],
    symbols: [
      { symbol: '[x, y]ᵀ', name: 'Input Coordinates', meaning: 'The original pixel coordinate vector.' },
      { symbol: '[x\', y\']ᵀ', name: 'Output Coordinates', meaning: 'The mapped coordinate vector after transformation.' },
      { symbol: 'A', name: 'Transformation Matrix', meaning: 'A 2×2 real matrix defining the linear spatial mapping.' }
    ],
    workedExample: {
      title: 'Rotating Point [2, 0]ᵀ by 90° Counter-Clockwise',
      input: 'Point X = [2, 0]ᵀ transformed by rotation matrix R(90°) = [[0, -1], [1, 0]]:',
      matrixDisplay: [
        [0, -1],
        [1, 0]
      ],
      calculation:
        'x\' = (0 × 2) + (-1 × 0) = 0\n' +
        'y\' = (1 × 2) + (0 × 0) = 2\n' +
        'New coordinates: X\' = [0, 2]ᵀ',
      output: 'The point along the positive horizontal axis rotates cleanly onto the positive vertical axis.'
    },
    observations: [
      'The origin [0, 0]ᵀ is always an invariant fixed point under any linear transformation.',
      'Parallel lines remain parallel after any linear transformation.',
      'Shearing shifts horizontal rows proportionally to their vertical distance, tilting square grids into parallelograms.'
    ],
    applications: [
      { name: 'Autonomous Driving Lane Detection', desc: 'Inverse perspective mapping transforms dashboard camera view into a bird’s-eye road view.' },
      { name: 'Video Stabilization & Gimbal Tracking', desc: 'Applying compensatory rotation and translation matrices to eliminate hand shake in video.' },
      { name: 'Augmented Reality (AR)', desc: 'Mapping virtual 3D models onto detected planar surfaces using homography matrices.' }
    ],
    keyTakeaways: [
      'A 2×2 matrix maps 2D coordinates to new 2D coordinates via linear multiplication.',
      'Specific matrices encode rotation, scaling, reflection, and shearing.',
      'All 2D linear transformations preserve straight lines and keep the origin stationary.'
    ]
  },

  8: {
    stepNumber: 8,
    code: '08',
    title: 'Matrix Blending',
    category: 'Visual Labs',
    oneLiner: 'Blend two image matrices using convex combination: C = αA + (1 − α)B.',
    formula: 'C = \\alpha A + (1 - \\alpha) B, \\quad \\alpha \\in [0, 1]',
    formulaDisplay: 'C = α · A + (1 − α) · B',
    whatIsThis:
      'Matrix blending combines two images of identical dimensions into a single composite image using weighted addition. The parameter α (alpha) controls the contribution of each image: when α = 1, only image A is visible; when α = 0, only image B is visible; when α = 0.5, both images contribute equally.',
    whyNeedIt:
      'Direct matrix addition (C = A + B) frequently produces pixel sums exceeding 255, resulting in severe highlight blowout. Convex combination guarantees that the blended result always stays strictly within the valid [0, 255] range without overflow.',
    howItWorks: [
      {
        step: 1,
        title: 'Ensure Dimension Match',
        description: 'Verify both matrices A and B have identical height H and width W.'
      },
      {
        step: 2,
        title: 'Choose Blending Factor',
        description: 'Select weight α between 0.0 and 1.0 (e.g. α = 0.7 gives 70% A and 30% B).'
      },
      {
        step: 3,
        title: 'Element-wise Convex Addition',
        description: 'Compute c_{ij} = α · a_{ij} + (1 - α) · b_{ij} for all rows i and columns j.'
      },
      {
        step: 4,
        title: 'Render Composite Image',
        description: 'Display the resulting matrix C smoothly without clamping artifacts.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'Image Matrix A', meaning: 'Primary input image matrix.' },
      { symbol: 'B', name: 'Image Matrix B', meaning: 'Secondary input image matrix.' },
      { symbol: 'α (alpha)', name: 'Blending Factor', meaning: 'Scalar weighting factor ∈ [0, 1].' },
      { symbol: 'C', name: 'Blended Matrix', meaning: 'The resulting composite image matrix.' }
    ],
    workedExample: {
      title: 'Blending Two Corresponding Pixels with α = 0.6',
      input: 'Pixel from Image A: a = 200; Pixel from Image B: b = 50. Alpha weight α = 0.6:',
      matrixDisplay: [
        [200, 50]
      ],
      calculation:
        'c = α · a + (1 - α) · b\n' +
        'c = (0.6 × 200) + (0.4 × 50)\n' +
        'c = 120 + 20 = 140',
      output: 'The resulting pixel intensity is 140, a balanced blend that never exceeds 255.'
    },
    observations: [
      'Dragging α from 0 to 1 produces a seamless cross-dissolve transition from image B to image A.',
      'Because α + (1 - α) = 1, the blended pixel value is always bounded between min(a, b) and max(a, b).',
      'This operation is mathematically known as a convex linear combination.'
    ],
    applications: [
      { name: 'Video Cross-Fade Transitions', desc: 'Smoothly transitioning between two scenes in video editing suites.' },
      { name: 'UI Transparency & Glassmorphism', desc: 'Compositing semi-transparent overlays on top of desktop backgrounds.' },
      { name: 'HDR Exposure Bracketing', desc: 'Fusing an under-exposed photograph with an over-exposed photograph to preserve full dynamic range.' }
    ],
    keyTakeaways: [
      'Convex matrix blending prevents numerical overflow by ensuring weights sum to 1.',
      'Alpha parameter α smoothly interpolates between two visual states.',
      'Every digital dissolve and translucent UI layer relies on this exact equation.'
    ]
  },

  9: {
    stepNumber: 9,
    code: '09',
    title: 'Background Detection',
    category: 'Visual Labs',
    oneLiner: 'Subtract an empty background from a video frame to isolate moving objects.',
    formula: 'D = |I - B| > T, \\quad F = M \\odot I',
    formulaDisplay: 'D = |I − B| > T,  F = M ⊙ I',
    whatIsThis:
      'Background subtraction is the foundation of motion vision. A surveillance camera maintains a reference matrix B of an empty scene. When a person or vehicle moves into view in frame I, subtracting the two image matrices (D = |I − B|) cancels out all static background pixels to near-zero (black), leaving only the altered foreground pixels illuminated.',
    whyNeedIt:
      'Video streams generate gigabytes of data every minute. Background subtraction allows computers to ignore 95% of every video frame, focusing expensive neural networks and trackers strictly on moving foreground objects.',
    subsections: [
      {
        title: 'Matrix Subtraction for Background Cancellation',
        content:
          'When an empty room background matrix B is subtracted from active frame I, identical background pixels cancel to zero: I(x, y) − B(x, y) ≈ 0.\n' +
          'Taking the absolute value D(x, y) = |I(x, y) − B(x, y)| ensures that both darker objects (e.g. black coat against white wall) and brighter objects (e.g. headlights at night) produce positive non-zero difference values.',
        formula: 'D(x, y) = |I(x, y) - B(x, y)|'
      },
      {
        title: 'Sensitivity Thresholding to Suppress Sensor Noise',
        content:
          'Physical camera sensors suffer from subtle thermal noise and illumination flickers (D ≈ 5 to 15) even in a completely static room.\n' +
          'Applying a threshold cutoff T converts raw analog differences into a clean binary segmentation mask M:\n' +
          'M(x, y) = 1 if D(x, y) > T (foreground), and 0 otherwise (background).',
        formula: 'M(x, y) = \\begin{cases} 1 & \\text{if } D(x, y) > T \\\\ 0 & \\text{otherwise} \\end{cases}'
      },
      {
        title: 'Foreground Object Extraction via Hadamard Masking',
        content:
          'Multiplying the original image I by the binary mask M via an element-wise Hadamard product isolates the moving subject in its original colors while completely erasing the background:\n' +
          'F(x, y) = M(x, y) × I(x, y).',
        formula: 'F = M \\odot I'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Save Background (B)',
        description: 'Take a picture of the empty room as your baseline reference matrix.'
      },
      {
        step: 2,
        title: 'Capture Active Frame (I)',
        description: 'Capture a new picture when an object moves into the field of view.'
      },
      {
        step: 3,
        title: 'Subtract Pixels (D)',
        description: 'Calculate absolute matrix difference: D = |I − B|.'
      },
      {
        step: 4,
        title: 'Threshold & Segment (M)',
        description: 'If D > T, flag as foreground mask (1); multiply F = M ⊙ I to isolate the subject.'
      }
    ],
    symbols: [
      { symbol: 'I', name: 'Active Frame Matrix', meaning: 'The live image containing the moving object.' },
      { symbol: 'B', name: 'Background Matrix', meaning: 'The baseline reference image of the empty scene.' },
      { symbol: 'D', name: 'Difference Matrix', meaning: 'Pixel-wise absolute delta: |I − B|.' },
      { symbol: 'T', name: 'Detection Threshold', meaning: 'Minimum intensity delta required to trigger motion classification.' },
      { symbol: 'M', name: 'Binary Segmentation Mask', meaning: 'Boolean matrix where 1 = Foreground, 0 = Background.' },
      { symbol: 'F', name: 'Segmented Foreground', meaning: 'Extracted object image: F = M ⊙ I.' }
    ],
    additionalFormulas: [
      { label: 'Difference Matrix', formula: 'D = |I - B|', desc: 'Element-wise absolute intensity difference.' },
      { label: 'Binary Thresholding', formula: 'M(x, y) = \\mathbb{I}(D(x, y) > T)', desc: 'Indicator function creating binary motion mask.' },
      { label: 'Foreground Isolation', formula: 'F = M \\odot I', desc: 'Hadamard product masking background to black.' }
    ],
    workedExample: {
      title: 'Checking One Pixel for Motion',
      input: 'Empty wall pixel B = 60. Person enters wearing a bright jacket I = 210. Threshold T = 25:',
      matrixDisplay: [
        [60, 210]
      ],
      calculation:
        'Difference D = |210 - 60| = 150\n' +
        'Compare against threshold: 150 > 25 (True)\n' +
        'Mask result: M = 1 (Motion detected at this pixel!)\n' +
        'Segmented value: F = 1 × 210 = 210 (Jacket preserved in full brightness)',
      output: 'The system highlights this pixel as part of the moving person.'
    },
    observations: [
      'Areas of the room that did not change cancel out to 0 (pure black).',
      'The threshold filters out subtle lighting flickers and camera sensor noise.',
      'The absolute value | | ensures both dark objects and light objects get detected.',
      'Setting threshold T too low introduces salt-and-pepper noise; setting T too high creates holes in the moving object.'
    ],
    applications: [
      { name: 'Security & Intrusion Surveillance', desc: 'Triggering alarms and video recording only when unauthorized motion enters a monitored zone.' },
      { name: 'Smart Traffic Flow Monitoring', desc: 'Counting vehicles and estimating highway congestion speeds using overhead cameras.' },
      { name: 'Video Conferencing Background Blur', desc: 'Segmenting the speaker’s silhouette in real time to apply virtual background blurs.' }
    ],
    keyTakeaways: [
      'Subtracting two images reveals only what changed.',
      'Unchanged areas cancel out to zero.',
      'Thresholding removes sensor noise to create a clean binary motion map.',
      'The binary mask isolates moving subjects via element-wise multiplication F = M ⊙ I.'
    ]
  },

  10: {
    stepNumber: 10,
    code: '10',
    title: 'Change Detection',
    category: 'Visual Labs',
    oneLiner: 'Compare two photos of the same scene to spot what was added, removed, or moved.',
    formula: 'D = |A - B| > T',
    formulaDisplay: 'D = |A − B| > T',
    whatIsThis:
      'Change detection compares two photographs of the same scene captured at different times (Time 1 vs Time 2). Unchanged structures cancel out to zero, while any object that was added, removed, or displaced produces a non-zero difference matrix D = |A − B|.',
    whyNeedIt:
      'Human visual inspection struggles with subtle changes across complex visual scenes, such as a missing microscopic resistor on a circuit board or structural crack growth on a bridge. Matrix differencing spots alterations in milliseconds.',
    subsections: [
      {
        title: 'Differential Image Analysis & Matrix Subtraction',
        content:
          'Given baseline matrix A and inspection matrix B, subtraction identifies every spatial pixel location where scene reflectance altered:\n' +
          'D(x, y) = |A(x, y) − B(x, y)|.\n' +
          'When an object is moved from position P₁ to position P₂, change detection produces two distinct difference clusters: a negative void at P₁ (where the object was taken) and a positive delta at P₂ (where the object was placed).',
        formula: 'D = |A - B|'
      },
      {
        title: 'Sensitivity Threshold Parameter Tuning',
        content:
          'Natural changes in ambient sunlight, cloud cover, and sensor exposure cause global baseline shifts across all pixels.\n' +
          'By tuning threshold parameter T, users separate minor atmospheric noise from genuine structural deviations.',
        formula: 'M(x, y) = 1 \\iff D(x, y) > T'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Reference Photo (A)',
        description: 'Capture the original baseline picture of the scene before any changes.'
      },
      {
        step: 2,
        title: 'Inspection Photo (B)',
        description: 'Capture a second picture after alterations occur.'
      },
      {
        step: 3,
        title: 'Matrix Difference (D)',
        description: 'Compute absolute difference: D = |A − B|.'
      },
      {
        step: 4,
        title: 'Threshold Flagging (M)',
        description: 'Highlight pixels exceeding sensitivity threshold T as verified alterations.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'Reference Matrix', meaning: 'Original photograph taken at time t₁.' },
      { symbol: 'B', name: 'Inspection Matrix', meaning: 'Second photograph taken at time t₂.' },
      { symbol: 'D', name: 'Difference Matrix', meaning: 'Absolute pixel change: |A − B|.' },
      { symbol: 'T', name: 'Sensitivity Threshold', meaning: 'Cutoff below which differences are attributed to lighting noise.' }
    ],
    additionalFormulas: [
      { label: 'Differential Change Map', formula: 'D = |A - B|', desc: 'Absolute pixel difference between two scenes.' },
      { label: 'Thresholded Change Flag', formula: 'M(x, y) = (D(x, y) > T)', desc: 'Boolean map highlighting confirmed physical alterations.' }
    ],
    workedExample: {
      title: 'Spotting a Missing Object',
      input: 'Photo 1 has a key on the desk (pixel = 230). Photo 2 has the key removed (desk pixel = 50). Threshold T = 30:',
      matrixDisplay: [
        [230, 50]
      ],
      calculation:
        'Difference D = |230 - 50| = 180\n' +
        'Check against threshold: 180 > 30 (True)\n' +
        'Result: An altered area is flagged at this pixel coordinate.',
      output: 'The system highlights the spot where the key was picked up.'
    },
    observations: [
      'Areas that stayed the same turn black (0 difference).',
      'When an object moves, it creates two spots: where it was taken from, and where it was placed.',
      'A good threshold prevents minor room lighting changes from looking like real alterations.'
    ],
    applications: [
      { name: 'Factory Quality Control', desc: 'Checking manufactured circuit boards to catch missing components.' },
      { name: 'Satellite Monitoring', desc: 'Tracking changes like deforestation or new construction over time.' },
      { name: 'Security Monitoring', desc: 'Detecting when an unattended bag is left in an airport hallway.' }
    ],
    keyTakeaways: [
      'Matrix subtraction highlights differences instantly.',
      'Identical regions cancel out to zero.',
      'Thresholding separates real physical changes from lighting fluctuations.'
    ]
  },

  11: {
    stepNumber: 11,
    code: '11',
    title: 'Image Inversion',
    category: 'Visual Labs',
    oneLiner: 'Flip dark and light pixel values using complement math: A′ = 255 − A.',
    formula: 'A\' = 255 - A, \\quad A\'\' = 255 - (255 - A) = A',
    formulaDisplay: 'A\' = 255 − A,  A\'\' = A',
    whatIsThis:
      'Image inversion converts an image into its photographic negative by subtracting each pixel intensity from the maximum 8-bit dynamic range ceiling (255). Pure black (0) flips to pure white (255), pure white (255) flips to pure black (0), and midtone gray (128) maps to 127.',
    whyNeedIt:
      'Human visual perception detects subtle low-contrast edges and fine structural lines more reliably when dark shadows are transformed into bright highlights against dark backdrops. Medical radiography (X-ray scans), astronomy, and document restoration rely heavily on negative image representations.',
    subsections: [
      {
        title: 'Complementary Dynamic Range Inversion',
        content:
          'In standard 8-bit digital imaging, intensities are bounded in [0, 255].\n' +
          'Inversion computes the algebraic complement of each pixel:\n' +
          'A′(x, y) = 255 − A(x, y).\n' +
          'Because the sum of any pixel and its inverted counterpart always equals 255 (A + A′ = 255), total dynamic range energy is symmetrically conserved across the grayscale spectrum.',
        formula: 'A\'(x, y) = 255 - A(x, y) \\iff A(x, y) + A\'(x, y) = 255'
      },
      {
        title: 'Medical Radiography & X-Ray Absorption Physics',
        content:
          'Medical X-ray film measures tissue density. Dense calcium in bones absorbs X-ray photons, casting an optical shadow that leaves underlying film crystals unexposed (dark in standard development).\n' +
          'Inverting the radiograph flips bone shadows into brilliant white structures, allowing radiologists to inspect hairline fractures with maximum visual clarity.',
        formula: '\\text{Bone Shadow } (0 \\le A \\le 30) \\implies \\text{Inverted Highlight } (225 \\le A\' \\le 255)'
      },
      {
        title: 'The Involution Property: Perfect Lossless Reversibility',
        content:
          'Like matrix inverse A⁻¹(Ax) = x and mirror reflection R² = I, photographic inversion is a mathematical involution:\n' +
          'A′′ = 255 − (255 − A) = 255 − 255 + A = A.\n' +
          'Applying inversion twice returns the original image with zero numerical loss.',
        formula: 'A\'\' = 255 - (255 - A) = A'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Read Pixel Intensity',
        description: 'Read the discrete 8-bit integer A(x, y) ∈ [0, 255].'
      },
      {
        step: 2,
        title: 'Subtract from 255',
        description: 'Calculate complementary intensity: A′(x, y) = 255 − A(x, y).'
      },
      {
        step: 3,
        title: 'Global Array Transformation',
        description: 'Execute the subtraction across all H × W matrix cells.'
      },
      {
        step: 4,
        title: 'Render Negative Canvas',
        description: 'Display inverted highlights and shadows.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'Original Pixel Intensity', meaning: 'Input brightness value between 0 (black) and 255 (white).' },
      { symbol: '255', name: 'Dynamic Range Ceiling', meaning: 'Upper bound of 8-bit unsigned integer depth (2⁸ − 1).' },
      { symbol: 'A\'', name: 'Inverted Pixel', meaning: 'Complementary brightness value: 255 − A.' },
      { symbol: 'k', name: 'Blend Factor', meaning: 'Continuous slider blending from original (k = 0) to full negative (k = 1).' }
    ],
    additionalFormulas: [
      { label: 'Negative Transformation', formula: 'A\' = 255 - A', desc: 'Direct 8-bit complementary intensity inversion.' },
      { label: 'Involution Identity', formula: '255 - (255 - A) = A', desc: 'Inverting twice returns the original image losslessly.' },
      { label: 'Inversion Blend Interpolation', formula: 'A\'_k = (1 - k)A + k(255 - A)', desc: 'Smooth transition from positive to negative photograph.' }
    ],
    workedExample: {
      title: 'Inverting Light and Dark Pixels',
      input: 'A dark shadow pixel (A = 25) and a bright highlight pixel (A = 235):',
      matrixDisplay: [
        [25, 235]
      ],
      calculation:
        'Dark pixel: 255 - 25 = 230 (becomes a bright highlight)\n' +
        'Bright pixel: 255 - 235 = 20 (becomes a dark shadow)\n' +
        'Midtone pixel: 255 - 128 = 127 (barely changes)',
      output: 'The brightness scale is completely reversed.'
    },
    observations: [
      'Inverting twice returns the exact original picture: 255 - (255 - A) = A.',
      'The sum of any original pixel and its inverted partner always equals 255.',
      'Midtone gray (128) is right at the center, so it barely changes.'
    ],
    applications: [
      { name: 'Medical X-Rays', desc: 'Viewing dense bone details as bright shapes on dark film.' },
      { name: 'Faded Document Recovery', desc: 'Making dark or faded handwriting on old paper easier to read.' },
      { name: 'Photo Film Processing', desc: 'Reversing camera film negatives into normal positive photographs.' }
    ],
    keyTakeaways: [
      'Inversion subtracts each pixel from 255.',
      'Dark becomes light, and light becomes dark.',
      'Doing it twice returns the original image without any loss.'
    ]
  },

  12: {
    stepNumber: 12,
    code: '12',
    title: 'Determinant Lab',
    category: 'Visual Labs',
    oneLiner: 'Understand the determinant of a 2×2 matrix as the geometric area scaling factor.',
    formula: '\\det(A) = ad - bc \\quad \\text{for} \\quad A = \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}',
    formulaDisplay: 'det(A) = ad − bc,  Area\' = |det(A)| · Area',
    whatIsThis:
      'The determinant of a 2×2 transformation matrix A = [[a, b], [c, d]] is the scalar quantity det(A) = ad − bc. Geometrically, it measures the exact factor by which any 2D surface area expands or contracts under that linear transformation. The sign of the determinant indicates spatial orientation: positive preserves orientation; negative flips orientation (mirror reflection); zero indicates dimensional collapse onto a 1D line.',
    whyNeedIt:
      'The determinant reveals fundamental geometric capabilities of any linear system: whether space expands or contracts, whether coordinates preserve chiral handedness, and whether the transformation can be reversed (det(A) ≠ 0).',
    subsections: [
      {
        title: 'The 2×2 Determinant Formula: det(A) = ad − bc',
        content:
          'For a matrix A = [[a, b], [c, d]], basis vector î = [1, 0]ᵀ maps to [a, c]ᵀ and ĵ = [0, 1]ᵀ maps to [b, d]ᵀ.\n' +
          'The determinant calculates the cross-difference of main and off-diagonals:\n' +
          'det(A) = (a × d) − (b × c).',
        formula: '\\det(A) = ad - bc'
      },
      {
        title: 'Geometric Area Scaling Factor',
        content:
          'Any geometric shape in the 2D plane (a polygon, circle, or digital photograph) with initial area S transforms into a shape with area S′ given by:\n' +
          'Area′ = |det(A)| × Area_initial.\n' +
          '• If |det(A)| > 1: The transformation stretches and expands area.\n' +
          '• If |det(A)| < 1: The transformation compresses and minifies area.\n' +
          '• If |det(A)| = 1: Area is perfectly preserved (e.g. pure rotations and shears).',
        formula: '\\text{Area}\' = |\\det(A)| \\cdot \\text{Area}_{\\text{initial}}'
      },
      {
        title: 'Signed Determinants & Orientation Reversal (det < 0)',
        content:
          'When det(A) < 0, the transformation contains a spatial reflection (mirror reversal).\n' +
          'The shape is flipped inside-out, reversing the clockwise vs counter-clockwise orientation of coordinate vertices.',
        formula: '\\det(A) < 0 \\implies \\text{Spatial Reflection (Chiral Reversal)}'
      },
      {
        title: 'Singular Matrices & 1D Dimensional Collapse (det = 0)',
        content:
          'When det(A) = 0, columns [a, c]ᵀ and [b, d]ᵀ are linearly dependent (collinear).\n' +
          'The entire 2D plane collapses into a flat 1D line or point (Rank 1 or 0), causing permanent area loss (Area′ = 0). Such matrices cannot be inverted.',
        formula: '\\det(A) = 0 \\implies \\text{Dimensional Collapse (Non-Invertible)}'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Extract Matrix Entries',
        description: 'Read the four entries of 2×2 matrix A: row 1 is [a, b], row 2 is [c, d].'
      },
      {
        step: 2,
        title: 'Calculate Cross Products',
        description: 'Multiply the main diagonal (a × d) and the off diagonal (b × c).'
      },
      {
        step: 3,
        title: 'Compute Difference',
        description: 'Subtract the off-diagonal product from the main diagonal: det(A) = ad − bc.'
      },
      {
        step: 4,
        title: 'Geometric Interpretation',
        description: 'Area of transformed shape = |det(A)| × original area.'
      }
    ],
    symbols: [
      { symbol: 'A', name: '2×2 Matrix', meaning: 'Linear transformation matrix [[a, b], [c, d]].' },
      { symbol: 'det(A)', name: 'Determinant', meaning: 'Signed area scaling factor ad − bc.' },
      { symbol: '|det(A)|', name: 'Absolute Area Scale', meaning: 'Magnitude of area scaling.' },
      { symbol: 'det(A) = 0', name: 'Singularity', meaning: 'Degenerate transformation that collapses 2D space into a 1D line.' }
    ],
    additionalFormulas: [
      { label: '2×2 Determinant', formula: '\\det(A) = ad - bc', desc: 'Formula for determinant of 2×2 matrix.' },
      { label: 'Area Transformation', formula: '\\text{Area}\' = |\\det(A)| \\cdot \\text{Area}', desc: 'Surface area expands or contracts by |det(A)|.' },
      { label: 'Product Determinant Theorem', formula: '\\det(A \\cdot B) = \\det(A) \\cdot \\det(B)', desc: 'The determinant of a product is the product of determinants.' }
    ],
    workedExample: {
      title: 'Scaling Matrix Area Expansion',
      input: 'Matrix A = [[2, 0], [0, 3]] acting on a unit square of area = 1:',
      matrixDisplay: [
        [2, 0],
        [0, 3]
      ],
      calculation:
        'det(A) = (a × d) - (b × c)\n' +
        'det(A) = (2 × 3) - (0 × 0) = 6 - 0 = 6\n' +
        'Transformed Area = |6| × 1 = 6',
      output: 'The original 1×1 unit square transforms into a 2×3 rectangle with an area of exactly 6 square units.'
    },
    observations: [
      'When det(A) = 1 (pure rotation), area is perfectly conserved.',
      'When det(A) < 0 (reflection), the shape is flipped like a mirror image.',
      'When det(A) = 0, the unit square collapses into a flat 1D line, losing one spatial dimension.'
    ],
    applications: [
      { name: 'Computer Graphics UV Mapping', desc: 'Measuring texture distortion and stretching when wrapping 2D textures onto 3D game models.' },
      { name: 'Robotics Kinematics', desc: 'Checking Jacobian determinants to identify singularities where robot arms lose mobility.' },
      { name: 'Calculus Change of Variables', desc: 'The Jacobian determinant scales the differential area element dx dy during double integrals.' }
    ],
    keyTakeaways: [
      'The determinant det(A) = ad − bc measures the area scaling factor of a 2D transformation.',
      'Negative determinants indicate spatial reflection (mirror reversal of orientation).',
      'det(A) = 0 indicates dimensional collapse; such matrices cannot be inverted.'
    ]
  },

  13: {
    stepNumber: 13,
    code: '13',
    title: 'Matrix Inverse',
    category: 'Visual Labs',
    oneLiner: 'Use the inverse matrix A⁻¹ to reverse transformations and restore original image coordinates.',
    formula: 'A^{-1} A = I \\implies x = A^{-1} x\', \\quad A^{-1} = \\frac{1}{\\det(A)} \\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}',
    formulaDisplay: 'A⁻¹ · A = I,  x = A⁻¹ · x\'',
    whatIsThis:
      'The inverse of a square matrix A is a unique matrix denoted A⁻¹ that undoes the spatial transformation performed by A. When A maps coordinate vector x to x′ via x′ = Ax, multiplying by A⁻¹ maps x′ right back to original x: x = A⁻¹x′. Multiplying A by A⁻¹ yields the identity matrix I (A⁻¹ · A = I), the matrix equivalent of the scalar number 1. A matrix has an inverse if and only if its determinant is non-zero (det(A) ≠ 0).',
    whyNeedIt:
      'When an image undergoes optical distortion, perspective tilt, camera shake, or coordinate deformation during physical capture or transmission, computing and applying A⁻¹ enables exact geometric reconstruction, returning every pixel and feature to its true original position.',
    subsections: [
      {
        title: 'Determinant & Invertibility Criterion (det(A) ≠ 0)',
        content:
          'A matrix is invertible (non-singular) if and only if its determinant is non-zero: det(A) ≠ 0.\n' +
          '• If det(A) ≠ 0: The matrix performs a bijective (one-to-one and onto) mapping across 2D space. Every input coordinate maps to a distinct output coordinate, preserving full 2D area (Rank 2).\n' +
          '• If det(A) = 0: The matrix is singular. It squashes 2D space onto a 1D line (Rank 1) or a single point (Rank 0). Multiple distinct points collapse onto the same line, resulting in irreversible information loss where no inverse function can exist (division by zero).',
        formula: '\\det(A) = ad - bc \\neq 0 \\implies A^{-1} \\text{ exists}'
      },
      {
        title: 'Adjugate Matrix Construction for 2×2 Matrices',
        content:
          'For any 2×2 matrix A = [[a, b], [c, d]], the inverse is computed algebraically using the adjugate matrix adj(A):\n' +
          '1. Swap the main diagonal entries: a ↔ d.\n' +
          '2. Negate the off-diagonal entries: b ➔ −b and c ➔ −c.\n' +
          '3. Scale every element of the resulting adjugate matrix by 1 / det(A).',
        formula: 'A^{-1} = \\frac{1}{ad - bc} \\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}'
      },
      {
        title: 'Bijective Mapping & The Round-Trip Identity',
        content:
          'The round-trip composition of forward matrix A followed by inverse matrix A⁻¹ leaves every coordinate vector unchanged:\n' +
          'x = A⁻¹(Ax) = (A⁻¹A)x = Ix = x.\n' +
          'Likewise, applying the inverse first followed by the forward matrix produces the identity: A(A⁻¹x) = (AA⁻¹)x = Ix = x.',
        formula: 'A^{-1} \\cdot A = A \\cdot A^{-1} = I = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Evaluate Determinant',
        description: 'Calculate det(A) = ad − bc. If det(A) = 0, the matrix is singular and cannot be inverted.'
      },
      {
        step: 2,
        title: 'Form Adjugate Matrix',
        description: 'Swap main diagonal entries (a and d) and negate off-diagonal entries (−b and −c).'
      },
      {
        step: 3,
        title: 'Multiply by 1 / det(A)',
        description: 'Multiply every entry of the adjugate matrix by the scalar reciprocal factor 1 / det(A).'
      },
      {
        step: 4,
        title: 'Coordinate Reconstruction',
        description: 'Multiply distorted coordinates x′ by A⁻¹ to restore original coordinates: x = A⁻¹ x′.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'Forward Matrix', meaning: 'The original 2×2 linear transformation matrix [[a, b], [c, d]].' },
      { symbol: 'A⁻¹', name: 'Inverse Matrix', meaning: 'The unique matrix satisfying A⁻¹ · A = I.' },
      { symbol: 'I', name: 'Identity Matrix', meaning: 'The neutral matrix [[1, 0], [0, 1]] that leaves coordinates unchanged.' },
      { symbol: 'det(A)', name: 'Determinant', meaning: 'Signed area scaling factor ad − bc. Must be non-zero for invertibility.' },
      { symbol: 'adj(A)', name: 'Adjugate Matrix', meaning: 'Matrix formed by swapping diagonal elements and negating off-diagonals.' },
      { symbol: 'x, x\'', name: 'Coordinate Vectors', meaning: 'Original coordinate point x = [x, y]ᵀ and transformed coordinate point x′ = [x′, y′]ᵀ.' }
    ],
    additionalFormulas: [
      { label: 'Round-Trip Identity', formula: 'A^{-1} \\cdot A = I', desc: 'Multiplying a matrix by its inverse yields the 2×2 identity matrix.' },
      { label: 'Coordinate Recovery', formula: 'x = A^{-1} \\cdot x\'', desc: 'Applying A⁻¹ to transformed coordinates restores original positions.' },
      { label: 'Determinant Reciprocal', formula: '\\det(A^{-1}) = \\frac{1}{\\det(A)}', desc: 'The determinant of the inverse matrix is the reciprocal of det(A).' },
      { label: 'Product Inverse Rule', formula: '(AB)^{-1} = B^{-1} A^{-1}', desc: 'The inverse of a matrix product reverses the order of operations.' }
    ],
    workedExample: {
      title: 'Inverting a 2×2 Scaling Matrix',
      input: 'Forward matrix A = [[2, 0], [0, 4]]:',
      matrixDisplay: [
        [2, 0],
        [0, 4]
      ],
      calculation:
        'det(A) = (2 × 4) - (0 × 0) = 8 (Non-zero, so invertible!)\n' +
        'Adjugate = [[4, 0], [0, 2]]\n' +
        'A⁻¹ = (1 / 8) · [[4, 0], [0, 2]] = [[0.5, 0], [0, 0.25]]\n' +
        'Verification: A⁻¹ · A = [[0.5×2, 0], [0, 0.25×4]] = [[1, 0], [0, 1]] = I',
      output: 'Applying A⁻¹ shrinks the enlarged coordinates back to their original size.'
    },
    observations: [
      'Applying A and then A⁻¹ returns all points to their starting coordinates.',
      'If you drag a slider such that det(A) = 0, the inverse matrix ceases to exist (division by zero).',
      'The inverse of a rotation by angle θ is simply a rotation by −θ: R(θ)⁻¹ = R(−θ).',
      'The inverse of a pure shear matrix S(k) = [[1, k], [0, 1]] is S(−k) = [[1, −k], [0, 1]].'
    ],
    applications: [
      { name: 'Camera Lens Distortion Correction', desc: 'Inverting fish-eye and barrel distortion matrices in action cameras and aerial drones.' },
      { name: 'Photogrammetry & 3D Scanning', desc: 'Inverting projection matrices to calculate real-world 3D coordinates from 2D photos.' },
      { name: 'Computer Graphics Undo & Scene Graphs', desc: 'Traversing inverted hierarchical matrices to transform mouse clicks back into model space.' },
      { name: 'Public Key Cryptography', desc: 'Matrix inversion forms the mathematical basis of Hill Cipher encryption and decryption.' }
    ],
    keyTakeaways: [
      'The inverse matrix A⁻¹ completely reverses the effect of transformation matrix A.',
      'A matrix can be inverted if and only if its determinant is non-zero (det(A) ≠ 0).',
      'Multiplying a matrix by its inverse always produces the Identity Matrix I: A⁻¹ · A = I.',
      'Singular matrices (det = 0) collapse dimensions, resulting in permanent information loss that cannot be undone.'
    ]
  },

  14: {
    stepNumber: 14,
    code: '14',
    title: 'Zoom & Matrix Inversion',
    category: 'Visual Labs',
    oneLiner: 'Resize images using diagonal scaling matrices S = diag(k, k) and reverse zoom via S⁻¹ = diag(1/k, 1/k).',
    formula: 'S = \\begin{bmatrix} k & 0 \\\\ 0 & k \\end{bmatrix}, \\quad S^{-1} = \\begin{bmatrix} 1/k & 0 \\\\ 0 & 1/k \\end{bmatrix}, \\quad S^{-1} \\cdot S = I',
    formulaDisplay: 'S = diag(k, k),  S⁻¹ = diag(1/k, 1/k),  S⁻¹ · S = I',
    whatIsThis:
      'Camera zoom and image scaling are diagonal linear coordinate transformations governed by the matrix S = [[k, 0], [0, k]]. When scale factor k > 1, coordinates expand away from the origin (magnification/zoom in); when 0 < k < 1, coordinates contract toward the origin (minification/zoom out). Applying the inverse diagonal scaling matrix S⁻¹ = [[1/k, 0], [0, 1/k]] precisely cancels the magnification and restores the initial coordinate scale without distortion.',
    whyNeedIt:
      'Digital displays vary from tiny smartwatches to massive ultra-wide monitors. Understanding scaling matrices is essential for responsive graphics, GPU texture sampling, image resizing, and optical zoom calibration.',
    subsections: [
      {
        title: 'Uniform Scaling Geometry & Diagonal Matrices',
        content:
          'A diagonal scaling matrix S = [[k, 0], [0, k]] acts on any coordinate point [x, y]ᵀ via matrix multiplication:\n' +
          'x′ = k·x and y′ = k·y.\n' +
          'Because both coordinate axes are multiplied by the exact same scalar factor k, the aspect ratio is strictly conserved, angles between vectors remain identical, and shapes expand isotropically without angular shearing.',
        formula: '\\begin{bmatrix} x\' \\\\ y\' \\end{bmatrix} = \\begin{bmatrix} k & 0 \\\\ 0 & k \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} k x \\\\ k y \\end{bmatrix}'
      },
      {
        title: 'Area Scaling & The Quadratic Determinant Rule',
        content:
          'While linear dimensions (width and height) grow by factor k, 2D surface area scales quadratically by the determinant.\n' +
          'For example, a 2× zoom (k = 2) quadruples the image area (4× pixel count), while a 3× zoom yields a 9× area expansion.',
        formula: '\\det(S) = k^2, \\quad \\det(S^{-1}) = \\frac{1}{k^2}, \\quad \\det(S^{-1}) \\cdot \\det(S) = 1',
        equations: [
          {
            label: 'Forward Scaling Determinant',
            formula: '\\det(S) = k^2',
            interpretation: '2D area grows with the square of linear magnification factor k.'
          },
          {
            label: 'Inverse Scaling Determinant',
            formula: '\\det(S^{-1}) = \\frac{1}{k^2}',
            interpretation: 'Inverse matrix shrinks the magnified area back by factor 1/k².'
          },
          {
            label: 'Round-Trip Area Conservation',
            formula: '\\det(S^{-1}) \\cdot \\det(S) = 1',
            interpretation: 'Applying S followed by S⁻¹ leaves overall surface area unchanged.'
          }
        ]
      },
      {
        title: 'Digital Resampling & Interpolation Algorithms',
        content:
          'In continuous geometry, scaling is seamless. However, digital images are discrete 2D arrays of pixels. When zooming in (k > 1), new pixels must be synthesized:\n' +
          '• Nearest Neighbor Interpolation: Copies the intensity of the nearest pixel coordinate. Fast and preserves original values, but creates visible blocky pixelation at high zoom.\n' +
          '• Bilinear Interpolation: Computes a weighted average of the 4 surrounding pixels, producing smooth gradients and softening jagged edges.\n' +
          '• Digital Zoom vs Optical Zoom: Digital zoom merely resamples existing discrete pixel data; unlike physical optical lenses, it cannot create new physical optical photons or resolve details below camera sensor resolution.',
        formula: '(x, y) = S^{-1}(x\', y\') = \\left(\\frac{x\'}{k}, \\frac{y\'}{k}\\right)'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Choose Zoom Factor (k)',
        description: 'Set uniform zoom factor k (e.g. k = 2.0 for 2× magnification, k = 0.5 for 50% minification).'
      },
      {
        step: 2,
        title: 'Construct Diagonal Matrix S',
        description: 'Place scale factor k on the main diagonal: S = [[k, 0], [0, k]]. Determinant is det(S) = k².'
      },
      {
        step: 3,
        title: 'Construct Inverse Matrix S⁻¹',
        description: 'Compute reciprocal 1/k for diagonal entries: S⁻¹ = [[1/k, 0], [0, 1/k]]. Determinant is 1/k².'
      },
      {
        step: 4,
        title: 'Reverse Zoom via S⁻¹',
        description: 'Multiply scaled coordinates by S⁻¹ to restore initial 1.00× scale: S⁻¹ · S = I.'
      }
    ],
    symbols: [
      { symbol: 'k', name: 'Zoom Scale Factor', meaning: 'Uniform linear magnification factor along both axes (k > 1 enlarges, k < 1 shrinks).' },
      { symbol: 'S', name: 'Scaling Matrix', meaning: 'Diagonal matrix [[k, 0], [0, k]] that scales coordinates isotropically.' },
      { symbol: 'S⁻¹', name: 'Inverse Zoom Matrix', meaning: 'Diagonal matrix [[1/k, 0], [0, 1/k]] that precisely reverses zoom S.' },
      { symbol: 'det(S) = k²', name: 'Area Scale Factor', meaning: 'The determinant of S; surface area expands quadratically with k².' },
      { symbol: 'I', name: 'Identity Matrix', meaning: 'The 2×2 neutral matrix [[1, 0], [0, 1]] representing 1.00× standard scale.' }
    ],
    additionalFormulas: [
      { label: 'Scaling Matrix', formula: 'S = \\begin{bmatrix} k & 0 \\\\ 0 & k \\end{bmatrix}', desc: 'Diagonal matrix for uniform 2D expansion.' },
      { label: 'Inverse Diagonal Rule', formula: 'S^{-1} = \\begin{bmatrix} 1/k & 0 \\\\ 0 & 1/k \\end{bmatrix}', desc: 'The inverse of a diagonal matrix is formed by taking the reciprocal of diagonal entries.' },
      { label: 'Quadratic Area Scaling', formula: '\\text{Area}\' = k^2 \\cdot \\text{Area}', desc: 'Surface area expands proportionately to the square of linear scale k.' },
      { label: 'Round-Trip Identity', formula: 'S^{-1} \\cdot S = I', desc: 'Restores the original coordinate proportions exactly.' }
    ],
    workedExample: {
      title: '2× Magnification on a 2×2 Image',
      input: 'A 2×2 matrix enlarged by k = 2 produces a 4×4 matrix (4 times the area):',
      matrixDisplay: [
        [100, 200],
        [50, 150]
      ],
      calculation:
        'Original area: 2 × 2 = 4 pixels\n' +
        'Scaled area: (2 × 2) × k² = 4 × 2² = 16 pixels\n' +
        'Each original single pixel expands into a 2×2 block of identical values under nearest neighbor.\n' +
        'Applying S⁻¹ = [[0.5, 0], [0, 0.5]]:\n' +
        'S⁻¹ · S = [[0.5×2, 0], [0, 0.5×2]] = [[1, 0], [0, 1]] = I (Restores 2×2 scale).',
      output: 'The image becomes twice as wide and twice as tall, and is perfectly restored by S⁻¹.'
    },
    observations: [
      'Digital zoom (unlike physical optical lens zoom) cannot create new optical detail; it resamples existing pixels.',
      'Zooming in too far reveals individual square pixel blocks (pixelation).',
      'The total number of pixels in the image scales with the square of the zoom factor (k²).',
      'Because S is diagonal, its inverse S⁻¹ is trivially computed by taking 1/k without cross-multiplication.'
    ],
    applications: [
      { name: 'Smartphone Camera Pinch-to-Zoom', desc: 'Real-time GPU texture scaling with bilinear/bicubic sampling filters.' },
      { name: 'Satellite Imagery Super-Resolution', desc: 'Deep learning neural networks upscaling low-resolution aerial photos.' },
      { name: 'Medical Endoscopy Magnification', desc: 'Surgeons zooming into micro-vascular tissue feeds during laparoscopic surgery.' },
      { name: 'Responsive Web Design', desc: 'SVG vector graphics and CSS transform: scale(k) rendering across high-DPI screens.' }
    ],
    keyTakeaways: [
      'Spatial zooming is governed by a diagonal scaling matrix S = diag(k, k).',
      'Linear dimensions scale by k, but image surface area scales quadratically by det(S) = k².',
      'The inverse zoom matrix S⁻¹ = diag(1/k, 1/k) exactly reverses scaling without shear distortion.',
      'Digital upscaling requires interpolation to approximate pixel values between discrete grid coordinates.'
    ]
  },

  15: {
    stepNumber: 15,
    code: '15',
    title: 'Matrix Multiplication & Optical Shadows',
    category: 'Visual Labs',
    oneLiner: 'Compare row-by-column matrix multiplication (C = A·B ≠ B·A) with element-wise Hadamard shadow masks (B = A ⊙ S).',
    formula: 'C = A \\cdot B \\quad \\text{vs} \\quad B = A \\odot S \\implies A = B \\oslash S',
    formulaDisplay: 'C = A · B (c_ij = ∑ a_ik · b_kj)  vs  B = A ⊙ S ⟹ A = B ⊘ S',
    whatIsThis:
      'This module contrasts two fundamental forms of matrix multiplication in computer vision and linear algebra:\n' +
      '1. Standard Matrix Multiplication (C = A · B): Combines rows of A with columns of B via dot products. It is non-commutative (AB ≠ BA) and models directional geometric transformations, lens cascades, and coordinate changes.\n' +
      '2. Hadamard Element-Wise Product (B = A ⊙ S): Multiplies corresponding matrix cells directly (b_ij = a_ij × s_ij). It models physical optical shadows falling across an image and can be mathematically inverted using entry-by-entry division: A = B ⊘ S.',
    whyNeedIt:
      'Confusing standard row-by-column matrix multiplication with element-wise multiplication is one of the most common pitfalls in machine learning, graphics rendering, and computer vision. Recognizing when to use dot products (geometry/filtering) versus entry-wise products (shadows/attenuation) is fundamental.',
    subsections: [
      {
        title: 'Standard Matrix Multiplication & Row-Column Dot Products',
        content:
          'Unlike scalar numbers where 3 × 5 = 5 × 3, matrix multiplication C = AB computes directional dot products between each row of A and each column of B:\n' +
          'c_{ij} = a_{i1}b_{1j} + a_{i2}b_{2j} + ... + a_{in}b_{nj} = ∑_{k=1}^n a_{ik} b_{kj}.\n' +
          'Geometrically, AB represents composite mapping: transformation B is applied first, followed by transformation A.',
        formula: 'c_{ij} = \\sum_{k=1}^n a_{ik} b_{kj}'
      },
      {
        title: 'Why Matrix Multiplication Does Not Commute (AB ≠ BA)',
        content:
          'In general, matrix multiplication is non-commutative: AB ≠ BA.\n' +
          '• Directional Pairing: AB dots rows of A with columns of B, whereas BA dots rows of B with columns of A.\n' +
          '• Visual Image Transposition: Multiplying pixel matrices AB vs BA causes horizontal visual features to rotate into vertical features.\n' +
          '• Commuting Cases: Commutativity (AB = BA) holds only in special symmetric cases, such as when multiplying by the Identity matrix I (AI = IA = A) or when both matrices share the exact same eigenvector basis.',
        formula: 'A \\cdot B \\neq B \\cdot A \\quad (\\text{Non-Commutative})'
      },
      {
        title: 'Optical Shadows via Hadamard Product (A ⊙ S)',
        content:
          'When an opaque obstacle casts a shadow on a real scene, light intensity is attenuated locally at each pixel rather than mixing across rows and columns. This is mathematically modeled by the element-wise Hadamard product:\n' +
          'B[i, j] = A[i, j] × S[i, j],\n' +
          'where A is the unshaded image matrix and S is the shadow transmission mask with values between 0.0 (total occlusion) and 1.0 (unobstructed ambient light).',
        formula: 'B = A \\odot S, \\quad b_{ij} = a_{ij} \\cdot s_{ij}'
      },
      {
        title: 'Exact Mathematical Shadow Inversion (A = B ⊘ S)',
        content:
          'Because the Hadamard product operates strictly entry-by-entry, it can be mathematically inverted without computing matrix inverses:\n' +
          'A[i, j] = B[i, j] / S[i, j]  (for all S[i, j] > 0).\n' +
          'In physical digital cameras, 8-bit quantization introduces slight roundoff in deep shadows, but the unshaded illumination is mathematically restored.',
        formula: 'A = B \\oslash S, \\quad a_{ij} = \\frac{b_{ij}}{s_{ij}}'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Compute Product AB',
        description: 'Take row i of A and column j of B to compute dot product entry c_{ij} = ∑ a_{ik}b_{kj}.'
      },
      {
        step: 2,
        title: 'Compute Product BA',
        description: 'Reverse the order: dot row i of B with column j of A to observe disparity AB ≠ BA.'
      },
      {
        step: 3,
        title: 'Evaluate Disparity Matrix',
        description: 'Calculate numerical difference Δ = |AB − BA| to measure non-commutativity.'
      },
      {
        step: 4,
        title: 'Cast & Invert Shadows',
        description: 'Apply shadow mask via B = A ⊙ S, then recover unshaded pixels via element-wise division A = B ⊘ S.'
      }
    ],
    symbols: [
      { symbol: 'A · B', name: 'Matrix Product', meaning: 'Standard linear algebraic dot product of rows and columns (non-commutative).' },
      { symbol: '⊙', name: 'Hadamard Product', meaning: 'Element-by-element matrix multiplication: c_{ij} = a_{ij} × b_{ij}.' },
      { symbol: '⊘', name: 'Hadamard Division', meaning: 'Element-by-element matrix division used to invert optical shadows: a_{ij} = b_{ij} / s_{ij}.' },
      { symbol: 'S', name: 'Shadow Mask Matrix', meaning: 'Spatial attenuation matrix with transmission coefficients between 0.0 (shadow) and 1.0 (bright).' },
      { symbol: 'Δ = |AB − BA|', name: 'Disparity Matrix', meaning: 'Matrix measuring the cell-by-cell numerical difference between AB and BA.' }
    ],
    additionalFormulas: [
      { label: 'Dot Product Definition', formula: 'c_{ij} = \\sum_{k=1}^n a_{ik} b_{kj}', desc: 'Standard row-by-column matrix multiplication formula.' },
      { label: 'Commuting Exception', formula: 'A \\cdot I = I \\cdot A = A', desc: 'Multiplying by the Identity matrix always commutes.' },
      { label: 'Shadow Attenuation', formula: 'B = A \\odot S, \\quad b_{ij} = a_{ij} \\cdot s_{ij}', desc: 'Casting an optical shadow by element-wise multiplication.' },
      { label: 'Shadow Inversion', formula: 'A = B \\oslash S, \\quad a_{ij} = b_{ij} / s_{ij}', desc: 'Exact mathematical shadow recovery via Hadamard division.' }
    ],
    guidedInquiry: [
      {
        question: '1. Do AB and BA share identical dimensions?',
        answer: 'Yes. Since A is n×n and B is n×n, both AB and BA produce valid n×n square outputs with identical shape.'
      },
      {
        question: '2. Are numerical values equal?',
        answer: 'Generally No. Unless A and B are commuting matrices (such as when B = I), AB and BA have completely distinct numerical entries.'
      },
      {
        question: '3. Do their resulting images match?',
        answer: 'No. Visual image matrices show that horizontal gradients in AB orient vertically in BA due to reversed row-column pairing.'
      },
      {
        question: '4. Why does matrix multiplication not commute?',
        answer: 'Real numbers commute (3 × 5 = 5 × 3), but matrices represent directional coordinate mappings: rotating and then shearing is fundamentally different from shearing first and then rotating.'
      }
    ],
    workedExample: {
      title: 'Casting and Removing a 50% Shadow',
      input: 'Unshaded flower petal pixel a = 200. Tree branch casts a shadow reducing light by half (s = 0.5):',
      matrixDisplay: [
        [200, 0.5]
      ],
      calculation:
        'Shadowed Pixel b = a × s = 200 × 0.5 = 100\n' +
        'Shadow Removal: a = b / s = 100 / 0.5 = 200\n' +
        'The unshaded petal brightness is perfectly recovered through element-wise division.',
      output: 'The original bright pixel value (200) is mathematically restored.'
    },
    observations: [
      'Standard matrix multiplication mixes rows and columns together, whereas Hadamard multiplication only interacts with corresponding cells.',
      'Multiplying by the Identity matrix I leaves any matrix unchanged (A · I = I · A = A).',
      'Reversing multiplication order (BA instead of AB) alters the resulting image dramatically.',
      'Shadowed regions can be restored by element-wise division as long as the shadow mask values are strictly greater than zero.'
    ],
    applications: [
      { name: 'Video Game Shading Pipelines', desc: 'Rendering engines multiply albedo texture matrices by dynamic ambient occlusion and shadow maps.' },
      { name: 'Satellite Terrain Shadow Normalization', desc: 'Removing mountain shadows in satellite imagery to accurately classify ground vegetation.' },
      { name: 'Deep Learning Convolution Layers', desc: 'Convolutional neural networks compute millions of dot products per frame.' },
      { name: 'Computational Photography', desc: 'Smartphone HDR burst photography isolating and brightening shadows in portraits.' }
    ],
    keyTakeaways: [
      'Standard matrix multiplication C = A · B computes dot products and is non-commutative (AB ≠ BA).',
      'Optical shadows are element-wise Hadamard products B = A ⊙ S.',
      'Shadowed images can be mathematically recovered by element-wise division: A = B ⊘ S.',
      'Commutativity (AB = BA) occurs only under special symmetric conditions, such as with the Identity matrix.'
    ]
  },

  16: {
    stepNumber: 16,
    code: '16',
    title: 'My Image, My Matrix',
    category: 'Visual Labs',
    oneLiner: 'Upload your own custom image or capture from webcam to inspect its live pixel matrix and apply 8 fundamental operations.',
    formula: 'A\' = f(A), \\quad \\dim(A) = H \\times W \\times C, \\quad C \\in \\{1, 3\\}',
    formulaDisplay: 'A\' = f(A),  dim(A) = H × W × C',
    whatIsThis:
      'This open laboratory bridges linear algebra theory with real-world digital media. Upload any photo from your device or capture a live frame from your webcam. Inspect the raw numerical values of your own face or surroundings, select custom regions of interest (ROI), and apply 8 core matrix operations explored throughout MathLens: scalar multiplication, addition, subtraction, rotation, scaling, reflection, shearing, and matrix inversion.',
    whyNeedIt:
      'Theoretical models are most powerful when applied to real-world data. Seeing your own photograph translated directly into rows and columns of numbers cements the core premise of visual linear algebra: every image is a matrix, and all image processing is matrix algebra.',
    subsections: [
      {
        title: 'Digital Images as 2D Arrays and 3D Spatial Tensors',
        content:
          'Every photograph stored on a computer or smartphone is represented as an array of numerical light values:\n' +
          '• Grayscale Images: A 2D matrix of dimensions H × W (Height rows by Width columns) where each entry A[r, c] ∈ [0, 255] represents monochrome brightness.\n' +
          '• Color Images: A 3D tensor of shape H × W × 3, consisting of three stacked 2D matrices for the Red, Green, and Blue color channels.',
        formula: 'A \\in \\mathbb{R}^{H \\times W \\times C}, \\quad C \\in \\{1, 3\\}'
      },
      {
        title: 'Pixel Intensity Operations (Point Arithmetic)',
        content:
          'Point operations alter brightness values without altering spatial coordinates:\n' +
          '• Scalar Multiplication: A′ = clamp(k · A, 0, 255). Uniformly brightens (k > 1) or dims (k < 1) the photograph.\n' +
          '• Matrix Addition (Blending): C = αA + (1 − α)B. Linear combination of two image matrices for cross-dissolves and watermark overlays.\n' +
          '• Matrix Subtraction (Inversion): A′ = 255 − A. Flips light and shadow into a photographic negative.',
        formula: 'A\'[i, j] = g(A[i, j])'
      },
      {
        title: '2D Spatial Coordinate Transformations',
        content:
          'Geometric transformations relocate pixel coordinates via 2×2 matrix multiplication [x′, y′]ᵀ = M · [x, y]ᵀ:\n' +
          '• Rotation R(θ): Rotates pixels around the origin by angle θ.\n' +
          '• Scaling S(k): Expands or contracts image dimensions.\n' +
          '• Reflection: Flips coordinates across coordinate axes (M_x or M_y).\n' +
          '• Shearing: Slants one coordinate axis proportionately to the other: [x + s_x·y, y]ᵀ.\n' +
          '• Inverse Mapping: To avoid empty holes in the output canvas, computer graphics uses backward coordinate mapping: (x, y) = M⁻¹(x′, y′).',
        formula: '\\begin{bmatrix} x\' \\\\ y\' \\end{bmatrix} = M \\begin{bmatrix} x \\\\ y \\end{bmatrix}'
      },
      {
        title: 'Sub-Matrices and Regions of Interest (ROI)',
        content:
          'Cropping an image is mathematically equivalent to extracting a sub-matrix A[r₁:r₂, c₁:c₂]. Inspecting local 5×5 or 10×10 ROIs exposes the discrete pixel quantization, local contrast gradients, and color variations that blend into smooth visual pictures.',
        formula: '\\text{ROI} = A[r_1:r_2, \\, c_1:c_2]'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Image Ingestion',
        description: 'Upload a PNG/JPEG file or stream live video from your webcam.'
      },
      {
        step: 2,
        title: 'Resolution Resampling',
        description: 'Resample the image to an interactive matrix grid (10×10, 20×20, 50×50, 100×100) to make numbers legible.'
      },
      {
        step: 3,
        title: 'ROI Pixel Inspection',
        description: 'Click any pixel on the photo to inspect its exact numerical grayscale or RGB tensor values.'
      },
      {
        step: 4,
        title: 'Execute Matrix Operations',
        description: 'Select from 8 operations (scalar, addition, subtraction, rotation, scaling, reflection, shearing, inverse) and test predictions.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'User Image Matrix', meaning: 'The 2D/3D numerical matrix extracted directly from your photo or camera.' },
      { symbol: 'f(A)', name: 'Matrix Operator', meaning: 'Linear algebraic transformation applied to the array.' },
      { symbol: 'H × W', name: 'Array Dimensions', meaning: 'Height (number of rows) and width (number of columns).' },
      { symbol: 'M', name: '2×2 Geometric Matrix', meaning: 'Transformation matrix mapping coordinate vectors [x, y]ᵀ to [x′, y′]ᵀ.' },
      { symbol: 'ROI', name: 'Region of Interest', meaning: 'A localized sub-matrix cropped for detailed pixel inspection.' }
    ],
    additionalFormulas: [
      { label: 'Scalar Brightness', formula: 'A\' = k \\cdot A, \\quad k \\in [0.1, 3.0]', desc: 'Multiplies pixel intensities by scalar factor k.' },
      { label: 'Alpha Blending', formula: 'C = \\alpha A + (1 - \\alpha) B', desc: 'Weighted linear combination of two image matrices.' },
      { label: '2D Rotation Matrix', formula: 'R(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}', desc: 'Rigid rotation preserving angles and lengths.' },
      { label: 'Horizontal Shear', formula: 'H_x = \\begin{bmatrix} 1 & s_x \\\\ 0 & 1 \\end{bmatrix}', desc: 'Slants x coordinates proportionately to y.' }
    ],
    workedExample: {
      title: 'Inverting a 2×2 User Photo Crop',
      input: 'User uploads a photo containing a 2×2 crop of a dark jacket and skin tone:',
      matrixDisplay: [
        [30, 45],
        [210, 195]
      ],
      calculation:
        'A\' = 255 - A\n' +
        'Row 1: [255 - 30, 255 - 45] = [225, 210]\n' +
        'Row 2: [255 - 210, 255 - 195] = [45, 60]',
      output: 'The dark jacket becomes brilliant white; the bright skin tone becomes deep charcoal.'
    },
    observations: [
      'Every photograph stored on your phone or computer is fundamentally a matrix of numbers.',
      'Switching between resolution levels shows how high-resolution continuous photos emerge from discrete pixel matrices.',
      'All professional image editing software (Photoshop, Lightroom) operates by running matrix algebra on your photos.',
      'Interactive pixel inspection reveals that visual edges correspond to sharp numerical differences between neighboring matrix entries.'
    ],
    applications: [
      { name: 'Computer Vision Training Pipelines', desc: 'Loading user photos as normalized NumPy / PyTorch tensors for neural network training.' },
      { name: 'Biometric Face Recognition', desc: 'Extracting landmark feature matrices from webcam images to verify identity.' },
      { name: 'Forensic Image Analysis', desc: 'Examining subtle matrix quantization artifacts to detect photo tampering and AI deepfakes.' },
      { name: 'Digital Photography Filters', desc: 'Real-time camera shader passes applying color balance and spatial warps on smartphones.' }
    ],
    keyTakeaways: [
      'Any photograph is a matrix of integers ready for mathematical analysis.',
      'Point operations modify pixel values; geometric operations relocate pixel coordinates.',
      'Sub-matrices (ROIs) can be isolated and processed independently.',
      'All modern image processing tools are built upon the fundamental matrix operations explored in MathLens.'
    ]
  },

  17: {
    stepNumber: 17,
    code: '17',
    title: 'Ray Optics & Optical Matrices',
    category: 'Ray Optics',
    oneLiner:
      'Model light rays as 2D spatial vectors, rotate beams via rotation matrix R(θ), formalize specular plane mirror reflection using d_r = R(θ)d_i, and analyze successive reflections (retroreflection: R_y · R_x = −I).',
    formula:
      'd_r = R(\\theta) d_i, \\quad R(\\theta) = \\begin{bmatrix} \\cos 2\\theta & \\sin 2\\theta \\\\ \\sin 2\\theta & -\\cos 2\\theta \\end{bmatrix}, \\quad R_{\\text{rot}}(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}, \\quad R_y R_x = -I',
    formulaDisplay:
      'd_r = R(θ) · d_i,  R(θ) = [cos 2θ  sin 2θ; sin 2θ  −cos 2θ],  R_rot(θ) = [cosθ  −sinθ; sinθ  cosθ],  R_y · R_x = −I',
    whatIsThis:
      'In geometric and matrix optics, propagating light rays in a 2D optical system are modeled as spatial direction vectors d = [dx, dy]ᵀ. Optical transformations—including rigid beam steering, specular plane mirror reflection, and successive reflections from multiple mirrors—are represented rigorously as linear 2×2 matrix operators. By representing optical elements as matrices, optical physicists and laser engineers evaluate multi-element mirror setups, resonators, and retroreflectors through straightforward matrix multiplication.',
    whyNeedIt:
      'Designing telescope optics, laser cavity resonators, LIDAR sensor systems, camera optics, and orbital retroreflectors requires tracking ray trajectories with high mathematical precision. Matrix optics replaces tedious manual trigonometry and geometric constructions with efficient, programmable matrix operations d′ = M · d that scale seamlessly across complex optical trains.',
    subsections: [
      {
        title: '1. Light Rays as 2D Direction Vectors',
        content:
          'In geometric and matrix optics, a propagating ray of light in the xy-plane is formalized as a 2D spatial direction vector d = [dx, dy]ᵀ:\n' +
          '• Horizontal and vertical displacement: Component dx represents horizontal propagation, and dy represents vertical propagation.\n' +
          '• Unit direction vector: The beam is normalized to unit length d̂ = d / ‖d‖ = [cos φ, sin φ]ᵀ with trajectory angle φ = atan2(dy, dx).\n' +
          '• Spatial ray slope: The tangent slope of the ray line is m = dy / dx.\n' +
          '• Vector magnitude: Optical speed and step displacement length are given by ‖d‖ = √(dx² + dy²).',
        formula: 'd = \\begin{bmatrix} dx \\\\ dy \\end{bmatrix}, \\quad \\hat{d} = \\frac{d}{\\|d\\|}, \\quad m = \\frac{dy}{dx}, \\quad \\|d\\| = \\sqrt{dx^2 + dy^2}',
        equations: [
          {
            label: 'Direction Vector',
            formula: '\\mathbf{d} = \\begin{bmatrix} dx \\\\ dy \\end{bmatrix}',
            interpretation: 'Spatial vector modeling horizontal displacement dx and vertical displacement dy.'
          },
          {
            label: 'Unit Direction Vector',
            formula: '\\mathbf{\\hat{d}} = \\frac{\\mathbf{d}}{\\|\\mathbf{d}\\|} = \\begin{bmatrix} \\cos\\phi \\\\ \\sin\\phi \\end{bmatrix}',
            interpretation: 'Normalized vector of unit length indicating the propagation trajectory angle φ.'
          },
          {
            label: 'Ray Slope',
            formula: 'm = \\frac{dy}{dx}',
            interpretation: 'Spatial slope of the light ray path in the Cartesian coordinate plane.'
          },
          {
            label: 'Vector Magnitude',
            formula: '\\|\\mathbf{d}\\| = \\sqrt{dx^2 + dy^2}',
            interpretation: 'Geometric length representing optical speed or step displacement magnitude.'
          }
        ]
      },
      {
        title: '2. Angular Rotation of a Light Ray via R_rot(θ)',
        content:
          'Rotation changes the direction of a ray while preserving its length and orientation.\n' +
          '• Rigid beam steering: Rotating a light beam counter-clockwise through angle θ about the optical pivot is achieved by multiplying the ray vector by the orthogonal 2D rotation matrix R_rot(θ).\n' +
          '• Length conservation: Because R_rot(θ) is an orthogonal matrix, ‖d′‖ = ‖d‖. The beam is redirected without stretching or compressing.\n' +
          '• Chirality preservation: The determinant det(R_rot(θ)) = cos²θ + sin²θ = +1. Rotation preserves ray chirality and orientation without reflection.',
        formula: 'R_{\\text{rot}}(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}, \\quad d\' = R_{\\text{rot}}(\\theta) d, \\quad \\det(R_{\\text{rot}}(\\theta)) = +1',
        equations: [
          {
            label: 'Rotation Matrix',
            formula: 'R_{\\mathrm{rot}}(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}',
            interpretation: 'Orthogonal transformation matrix steering the light beam through angle θ.'
          },
          {
            label: 'Transformed Direction',
            formula: '\\mathbf{d}\' = R_{\\mathrm{rot}}(\\theta) \\mathbf{d}',
            interpretation: 'New rotated ray vector following counter-clockwise rotation by angle θ.'
          },
          {
            label: 'Determinant',
            formula: '\\det(R_{\\mathrm{rot}}(\\theta)) = +1',
            interpretation: 'Positive unit determinant confirms orientation and chirality are strictly conserved.'
          }
        ]
      },
      {
        title: '3. Specular Plane Mirror Reflection Matrix R(θ)',
        content:
          'For a flat plane mirror inclined at an angle θ with respect to the horizontal x-axis, specular reflection reverses the component perpendicular to the mirror surface:\n' +
          '• Reflection matrix: Governs reflection across a plane mirror inclined at angle θ with the x-axis.\n' +
          '• Reflected ray determination: d_r = R(θ) · d_i, where d_i is the incident ray vector arriving at the mirror.\n' +
          '• Law of reflection: The angle of incidence i equals the angle of reflection r (i = r), both measured strictly from the mirror normal n̂ = [−sin θ, cos θ]ᵀ.\n' +
          '• Involution property: Reflecting twice across the same mirror plane restores the original ray: R(θ)² = I.\n' +
          '• Chiral inversion: The determinant det(R(θ)) = −cos² 2θ − sin² 2θ = −1, representing chiral inversion (orientation flip).\n' +
          '• Core principle: This shows that the direction of the reflected ray is governed by both the incident ray direction and the orientation of the mirror plane.',
        formula: 'R(\\theta) = \\begin{bmatrix} \\cos 2\\theta & \\sin 2\\theta \\\\ \\sin 2\\theta & -\\cos 2\\theta \\end{bmatrix}, \\quad d_r = R(\\theta) d_i, \\quad R(\\theta)^2 = I, \\quad \\det(R(\\theta)) = -1',
        equations: [
          {
            label: 'Specular Reflection Matrix',
            formula: 'R(\\theta) = \\begin{bmatrix} \\cos 2\\theta & \\sin 2\\theta \\\\ \\sin 2\\theta & -\\cos 2\\theta \\end{bmatrix}',
            interpretation: 'Reflects incoming ray vectors across a mirror plane tilted at angle θ.'
          },
          {
            label: 'Reflected Ray Vector',
            formula: '\\mathbf{d}_r = R(\\theta) \\mathbf{d}_i',
            interpretation: 'Direct linear matrix product yielding the reflected ray trajectory.'
          },
          {
            label: 'Involution Property',
            formula: 'R(\\theta)^2 = I',
            interpretation: 'Reflecting twice across the same mirror plane returns the ray to its initial state.'
          },
          {
            label: 'Determinant (Inversion)',
            formula: '\\det(R(\\theta)) = -1',
            interpretation: 'Negative unit determinant represents reflection / chiral parity flip.'
          }
        ]
      },
      {
        title: '4. Successive Reflections & 90° Corner Cube Retroreflection',
        content:
          'When light undergoes two successive reflections across two plane mirrors intersecting at angle α:\n' +
          '• Dual reflection theorem: Two successive reflections from mirrors separated by angle α produce a net pure rotation by 2α: R₂ · R₁ = R_rot(2α).\n' +
          '• Perpendicular mirrors (α = 90° corner reflector): R_total = R_y · R_x = [[−1, 0], [0, 1]] · [[1, 0], [0, −1]] = [[−1, 0], [0, −1]] = −I.\n' +
          '• Commutativity at 90°: R_y · R_x = R_x · R_y = −I. Because the matrices commute to −I, the reflection order does not matter!\n' +
          '• Retroreflection: Multiplying any incoming ray d_i by −I produces d_r2 = −I · d_i = −d_i. The beam emerges exactly anti-parallel (180° reversed) to its incoming direction, regardless of the angle of incidence!\n' +
          '• Non-commutativity for α ≠ 90°: Order A (M1 then M2) rotates by +2α, while Order B (M2 then M1) rotates by −2α. The emerging rays diverge by |4α| mod 360°.',
        formula: 'R_y R_x = R_x R_y = -I = \\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix} \\implies d_{r2} = -d_i, \\quad R_2 R_1 = R_{\\text{rot}}(2\\alpha)',
        equations: [
          {
            label: 'Corner Cube Retroreflection',
            formula: 'R_y R_x = R_x R_y = -I = \\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}',
            interpretation: 'For perpendicular 90° mirrors, the matrices commute to composite negative identity −I.'
          },
          {
            label: 'Antiparallel Return Ray',
            formula: '\\mathbf{d}_{r2} = -I \\mathbf{d}_i = -\\mathbf{d}_i',
            interpretation: 'Light returns exactly 180° reversed toward its light source, independent of incident angle.'
          },
          {
            label: 'General Dual Reflection Theorem',
            formula: 'R_2 R_1 = R_{\\mathrm{rot}}(2\\alpha)',
            interpretation: 'Successive reflections from two mirrors at angle α produce a net beam rotation of 2α.'
          }
        ]
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Define Ray Direction Vector',
        description: 'Represent the optical beam as direction vector d = [dx, dy]ᵀ with unit normalization d̂ = d / ‖d‖.'
      },
      {
        step: 2,
        title: 'Rotate Beam via R_rot(θ)',
        description: 'Multiply by standard 2D rotation matrix R_rot(θ) = [cosθ, −sinθ; sinθ, cosθ] to steer the ray without distortion.'
      },
      {
        step: 3,
        title: 'Specular Mirror Reflection R(θ)',
        description: 'Reflect off a mirror inclined at angle θ via d_r = R(θ) · d_i where R(θ) = [cos 2θ, sin 2θ; sin 2θ, −cos 2θ].'
      },
      {
        step: 4,
        title: 'Multi-Mirror Retroreflection',
        description: 'Reflect off perpendicular mirrors (α = 90°) to achieve composite product −I, sending light 180° back toward its source.'
      }
    ],
    symbols: [
      { symbol: 'd = [dx, dy]ᵀ', name: 'Ray Direction Vector', meaning: 'Spatial direction and velocity vector of propagating light ray.' },
      { symbol: 'd̂', name: 'Unit Direction Vector', meaning: 'd / ‖d‖, normalized unit-length vector indicating beam direction.' },
      { symbol: 'R_rot(θ)', name: 'Beam Rotation Matrix', meaning: '[[cosθ, −sinθ], [sinθ, cosθ]] steering the beam angle rigidly.' },
      { symbol: 'θ', name: 'Mirror Orientation Angle', meaning: 'Angle between the mirror plane and the optical x-axis (0° to 180°).' },
      { symbol: 'R(θ)', name: 'Plane Mirror Reflection Matrix', meaning: '[[cos 2θ, sin 2θ], [sin 2θ, −cos 2θ]] reflecting rays across mirror plane θ.' },
      { symbol: 'n̂', name: 'Mirror Normal Unit Vector', meaning: '[−sin θ, cos θ]ᵀ perpendicular to the reflective mirror surface.' },
      { symbol: 'i, r', name: 'Incidence & Reflection Angles', meaning: 'Angles measured from mirror normal n̂; Snell’s Law: i = r.' },
      { symbol: 'R_x', name: 'Horizontal Mirror Matrix', meaning: '[[1, 0], [0, −1]] reflecting across the horizontal x-axis (θ = 0°).' },
      { symbol: 'R_y', name: 'Vertical Mirror Matrix', meaning: '[[−1, 0], [0, 1]] reflecting across the vertical y-axis (θ = 90°).' },
      { symbol: '-I', name: 'Retroreflector Composite Matrix', meaning: '[[−1, 0], [0, −1]] reversing ray direction 180° back toward source.' },
      { symbol: 'α', name: 'Intersection Angle Between Mirrors', meaning: 'Angle separating two plane mirrors; successive reflection yields rotation R_rot(2α).' }
    ],
    additionalFormulas: [
      { label: 'Normalized Ray Vector', formula: '\\hat{d} = \\frac{d}{\\|d\\|} = \\begin{bmatrix} \\cos\\phi \\\\ \\sin\\phi \\end{bmatrix}', desc: 'Unit-length direction vector with trajectory angle φ.' },
      { label: 'Beam Rotation Matrix', formula: 'R_{\\text{rot}}(\\theta) = \\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}', desc: 'Steers light beam by angle θ; det(R) = +1.' },
      { label: 'Inclined Mirror Reflection Matrix', formula: 'R(\\theta) = \\begin{bmatrix} \\cos 2\\theta & \\sin 2\\theta \\\\ \\sin 2\\theta & -\\cos 2\\theta \\end{bmatrix}', desc: 'Specular reflection matrix for mirror inclined at angle θ with x-axis.' },
      { label: 'Reflected Ray Vector', formula: 'd_r = R(\\theta) d_i', desc: 'Direct linear matrix multiplication computing reflected ray direction.' },
      { label: 'Mirror Involution Property', formula: 'R(\\theta)^2 = I', desc: 'Reflecting twice across the same mirror plane restores the original ray vector.' },
      { label: 'Corner Cube Retroreflection', formula: 'R_y R_x = R_x R_y = -I \\implies d_{r2} = -d_i', desc: 'Perpendicular 90° mirrors reverse ray direction by 180° regardless of incidence.' },
      { label: 'Dual Mirror Rotation Theorem', formula: 'R_2 \\cdot R_1 = R_{\\text{rot}}(2\\alpha)', desc: 'Reflecting across two mirrors angled at α produces a pure rotation by 2α.' }
    ],
    workedExample: {
      title: 'Ray Rotation and Plane Mirror Reflection Calculations',
      input: '1) Initial ray d = [2, 1]ᵀ rotated by θ = 30°.\n2) Incident ray d_i = [0.707, -0.707]ᵀ reflected off mirror inclined at θ = 30°.\n3) Ray entering perpendicular 90° corner reflector (Rx then Ry):',
      matrixDisplay: [
        [0.866, -0.5],
        [0.5, 0.866]
      ],
      calculation:
        'Example 1 (Beam Rotation):\n' +
        'R_rot(30°) = [[cos 30°, -sin 30°], [sin 30°, cos 30°]] = [[0.866, -0.500], [0.500, 0.866]]\n' +
        'd\' = R_rot(30°) · [2, 1]ᵀ = [2(0.866) - 1(0.500), 2(0.500) + 1(0.866)]ᵀ = [1.232, 1.866]ᵀ\n\n' +
        'Example 2 (Plane Mirror Reflection with θ = 30°):\n' +
        '2θ = 60° → cos(60°) = 0.500, sin(60°) = 0.866\n' +
        'R(30°) = [[cos 60°, sin 60°], [sin 60°, -cos 60°]] = [[0.500, 0.866], [0.866, -0.500]]\n' +
        'd_r = R(30°) · [0.707, -0.707]ᵀ = [0.500(0.707) + 0.866(-0.707), 0.866(0.707) - 0.500(-0.707)]ᵀ = [-0.259, 0.966]ᵀ\n\n' +
        'Example 3 (90° Corner Retroreflector):\n' +
        'R_y · R_x = [[-1, 0], [0, 1]] · [[1, 0], [0, -1]] = [[-1, 0], [0, -1]] = -I\n' +
        'd\'\' = -I · [0.707, -0.707]ᵀ = [-0.707, 0.707]ᵀ = -d_i (Exact 180° turnaround!)',
      output: 'All optical beam paths match linear matrix operations d\' = R · d with absolute geometric precision.'
    },
    observations: [
      'A plane mirror reflection matrix is an involution: R(θ)² = I (reflecting twice restores the original direction).',
      'The direction of the reflected ray is governed by both the incident ray direction and the orientation of the mirror plane: d_r = R(θ)d_i.',
      'Two perpendicular mirrors form a retroreflector with matrix product R_y · R_x = −I, returning rays antiparallel regardless of incident angle.',
      'Single reflections reverse chiral orientation (det = −1), while pure beam rotations preserve orientation (det = +1).'
    ],
    applications: [
      { name: 'Apollo Lunar Laser Ranging Retroreflectors', desc: 'Astronauts placed corner-cube prism retroreflectors on the Moon to measure Earth-Moon distance with millimeter laser precision.' },
      { name: 'Laser Cavity Resonators & ABCD Matrices', desc: 'Transfer matrices simulate optical photon round-trips inside helium-neon and ultrafast fiber laser cavities.' },
      { name: 'Highway & Bicycle Safety Retroreflectors', desc: 'Corner-cube micro-prisms bounce vehicle headlight beams directly back to the driver’s eyes in the dark.' },
      { name: 'Computer Graphics & Photorealistic Ray Tracing', desc: 'Matrix linear transformations d_r = R(θ)d_i accelerate real-time specular highlights and mirror reflections on GPU shaders.' }
    ],
    keyTakeaways: [
      'Propagating light rays are spatial vectors d = [dx, dy]ᵀ; optical reflections and rotations are linear matrix transformations.',
      'The reflection matrix for a mirror inclined at angle θ with the x-axis is R(θ) = [cos 2θ, sin 2θ; sin 2θ, −cos 2θ], with d_r = R(θ)d_i.',
      'Perpendicular mirrors (α = 90°) commute to R_y · R_x = −I, achieving retroreflection (d_r2 = −d_i).',
      'Successive reflections across mirrors separated by angle α create a pure rotation by 2α: R₂ · R₁ = R_rot(2α).'
    ]
  },

  18: {
    stepNumber: 18,
    code: '18',
    title: 'Eigenvalues & Eigenvectors',
    category: 'Visual Labs',
    oneLiner: 'Discover the invariant directions where a linear transformation acts as pure scalar stretching: Av = λv.',
    formula: 'A \\vec{v} = \\lambda \\vec{v}, \\quad \\det(A - \\lambda I) = 0, \\quad (A - \\lambda I)\\vec{v} = \\vec{0}',
    formulaDisplay: 'A · v = λ · v,  det(A − λI) = 0,  (A − λI)v = 0',
    whatIsThis:
      'When a matrix transforms space, it usually rotates and shears vectors onto completely new lines. However, for every transformation there exist special invariant directions called eigenvectors (v). When matrix A acts on an eigenvector v, it does not rotate it at all—it merely stretches, shrinks, or reflects it along its original directional line by a scalar factor called the eigenvalue (λ): Av = λv.',
    whyNeedIt:
      'Eigenvalues and eigenvectors simplify complex multidimensional matrix transformations by breaking them down into their natural, uncoupled coordinate axes. They form the foundation of Google’s PageRank algorithm, facial recognition (Eigenfaces/PCA), quantum mechanical wavefunctions, and structural vibration analysis in engineering.',
    subsections: [
      {
        title: 'The Invariant Direction Principle (Av = λv)',
        content:
          'For almost any vector x, the transformed vector Ax points in a completely different direction. But if vector v is an eigenvector, transformation by matrix A maintains its exact straight-line span:\n' +
          'Av = λv.\n' +
          'The transformation along this line acts purely as scalar multiplication by eigenvalue λ.',
        formula: 'A \\vec{v} = \\lambda \\vec{v}'
      },
      {
        title: 'Solving the Characteristic Equation: det(A − λI) = 0',
        content:
          'Rearranging Av = λv yields the homogeneous linear system (A − λI)v = 0.\n' +
          'For a non-zero eigenvector v to exist, the matrix (A − λI) must be non-invertible (singular). This requires its determinant to vanish:\n' +
          'det(A − λI) = 0.\n' +
          'For a 2×2 matrix, this expands into the characteristic quadratic polynomial: λ² − tr(A)λ + det(A) = 0. The roots of this equation are the eigenvalues λ.',
        formula: '\\det(A - \\lambda I) = \\lambda^2 - \\text{tr}(A)\\lambda + \\det(A) = 0'
      },
      {
        title: 'Geometric Spectrum of Eigenvalues (λ > 0, λ < 0, λ = 0)',
        content:
          '• λ > 1: Expands/stretches vectors outward along the eigenvector direction.\n' +
          '• 0 < λ < 1: Compresses/shrinks vectors inward toward the origin.\n' +
          '• λ = 1: Fixed invariant subspace (vectors along this axis remain completely unchanged).\n' +
          '• λ = −1: Negative eigenvalue reflection! For mirror matrix A = [[−1, 0], [0, 1]], the vector v₁ = [1, 0]ᵀ maps to [−1, 0]ᵀ = −1·v₁. It points backward, yet remains on the exact same invariant straight-line subspace!\n' +
          '• λ = 0: Dimensional collapse. The eigenvector lies in the null space (kernel) of matrix A.',
        formula: 'A \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} -1 \\\\ 0 \\end{bmatrix} = (-1) \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}'
      },
      {
        title: 'Why Pure 2D Rotations Lack Real Eigenvectors',
        content:
          'When an object rotates in the 2D plane by angle θ (other than 0° or 180°), every single direction in the plane rotates off its line. Solving det(R(θ) − λI) = 0 yields complex conjugate roots λ = cosθ ± i·sinθ = e^{±iθ}. Because there are no real roots, no real 1D line in the plane remains invariant.',
        formula: '\\det(R(\\theta) - \\lambda I) = \\lambda^2 - 2\\lambda\\cos\\theta + 1 = 0 \\implies \\lambda = e^{\\pm i\\theta}'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'The Invariant Condition',
        description: 'Set up the fundamental relation: Av = λv, which rearranges to (A − λI)v = 0.'
      },
      {
        step: 2,
        title: 'Solve Characteristic Equation',
        description: 'Set det(A − λI) = 0 and solve the quadratic polynomial to find eigenvalues λ.'
      },
      {
        step: 3,
        title: 'Solve for Eigenvectors',
        description: 'Substitute each eigenvalue λ back into (A − λI)v = 0 to solve for the invariant vector directions.'
      },
      {
        step: 4,
        title: 'Geometric Interpretation',
        description: 'Input vectors along v maintain their exact angle, scaling in length by factor λ.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'Transformation Matrix', meaning: 'The n×n linear operator acting on vector space.' },
      { symbol: 'v', name: 'Eigenvector', meaning: 'A non-zero vector whose direction remains unchanged under A: Av = λv.' },
      { symbol: 'λ (lambda)', name: 'Eigenvalue', meaning: 'The scalar scaling factor by which eigenvector v is stretched or shrunk.' },
      { symbol: 'I', name: 'Identity Matrix', meaning: 'Square identity matrix matching the dimensions of A.' },
      { symbol: 'det(A − λI) = 0', name: 'Characteristic Equation', meaning: 'Polynomial whose roots yield the eigenvalues of A.' },
      { symbol: 'tr(A)', name: 'Matrix Trace', meaning: 'Sum of main diagonal entries (a + d), equal to the sum of eigenvalues λ₁ + λ₂.' }
    ],
    additionalFormulas: [
      { label: 'Eigenvalue Definition', formula: 'A \\vec{v} = \\lambda \\vec{v} \\iff (A - \\lambda I)\\vec{v} = \\vec{0}', desc: 'Fundamental eigenvector equation.' },
      { label: 'Characteristic Polynomial', formula: '\\lambda^2 - \\text{tr}(A)\\lambda + \\det(A) = 0', desc: 'Quadratic equation to compute 2×2 eigenvalues.' },
      { label: 'Trace & Determinant Relation', formula: '\\text{tr}(A) = \\lambda_1 + \\lambda_2, \\quad \\det(A) = \\lambda_1 \\lambda_2', desc: 'Trace is sum of eigenvalues; determinant is product of eigenvalues.' },
      { label: 'Reflection Invariant Subspace', formula: 'A = \\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix} \\implies \\lambda_1 = -1, \\, \\lambda_2 = 1', desc: 'Reflection matrices have eigenvalues ±1 preserving orthogonal axes.' }
    ],
    guidedInquiry: [
      {
        question: '1. Why do most vectors rotate off their span, but eigenvectors do not?',
        answer: 'Matrix transformations generally shear and rotate coordinate space. Eigenvectors represent the natural principal axes of the transformation where shear is zero and the mapping reduces to simple 1D scalar stretching.'
      },
      {
        question: '2. What happens when an eigenvalue is negative (e.g. λ = −1)?',
        answer: 'The vector flips 180° backward along the exact same straight line (Av = −v). The direction flips, but the 1D linear subspace (the line through the origin) remains invariant.'
      },
      {
        question: '3. Can a rotation matrix have real eigenvectors in 2D?',
        answer: 'Only for 0° (identity matrix, all vectors are eigenvectors with λ = 1) and 180° (all vectors are eigenvectors with λ = −1). For all other angles, every vector rotates off its span, yielding complex eigenvalues.'
      },
      {
        question: '4. What does an eigenvalue of zero (λ = 0) mean geometrically?',
        answer: 'If λ = 0, then Av = 0·v = 0. The matrix crushes that entire eigenvector dimension down to a single point at the origin. This occurs if and only if the matrix is singular (det(A) = 0).'
      }
    ],
    workedExample: {
      title: 'Finding Eigenvalues of A = [[2, 0], [0, 1]]',
      input: 'Diagonal matrix A that doubles horizontal coordinates while preserving vertical coordinates:',
      matrixDisplay: [
        [2, 0],
        [0, 1]
      ],
      calculation:
        'det(A - λI) = (2 - λ)(1 - λ) - 0 = 0\n' +
        'Eigenvalues: λ₁ = 2,  λ₂ = 1\n' +
        'For λ₁ = 2: A · [1, 0]ᵀ = [2, 0]ᵀ = 2 · [1, 0]ᵀ → Eigenvector v₁ = [1, 0]ᵀ (x-axis)\n' +
        'For λ₂ = 1: A · [0, 1]ᵀ = [0, 1]ᵀ = 1 · [0, 1]ᵀ → Eigenvector v₂ = [0, 1]ᵀ (y-axis)',
      output: 'Vectors along the x-axis double in length without rotating; vectors along the y-axis stay completely unchanged.'
    },
    observations: [
      'Rotate the input vector X. When X and AX lie on the exact same straight line, you have found an eigenvector!',
      'When λ > 1, the eigenvector expands; when 0 < λ < 1, it contracts; when λ < 0, it flips direction 180° along the same line.',
      'For pure rotation matrices (by angles other than 0° or 180°), there are no real eigenvectors because all vectors rotate off their line.',
      'The determinant equals the product of eigenvalues: det(A) = λ₁ · λ₂. If any eigenvalue is 0, det(A) = 0.'
    ],
    applications: [
      { name: 'Google PageRank Algorithm', desc: 'Ranking billions of web pages by computing the dominant eigenvector of the global web link transition matrix.' },
      { name: 'Eigenfaces Facial Recognition', desc: 'Compressing facial image databases by projecting photographs onto the principal eigenvectors of pixel covariance (PCA).' },
      { name: 'Bridge & Earthquake Resonance Analysis', desc: 'Civil engineers compute the lowest eigenvalues of structural stiffness matrices to avoid catastrophic resonance collapses.' },
      { name: 'Quantum Mechanical Energy States', desc: 'In quantum physics, physical observables are Hermitian operators whose eigenvalues correspond to measurable energy levels.' }
    ],
    keyTakeaways: [
      'Eigenvectors are special directions that do not rotate when transformed by matrix A.',
      'Eigenvalues λ are the scalar factors by which eigenvectors are stretched or shrunk: Av = λv.',
      'Negative eigenvalues (λ = −1) preserve straight-line subspaces while flipping vector direction.',
      'Eigen-decomposition reveals the fundamental axes of vibration, variance, and stability in physical and digital systems.'
    ]
  },

  19: {
    stepNumber: 19,
    code: '19',
    title: 'Rank of a Matrix — Information Redundancy in Images & Physics',
    category: 'Matrix Rank',
    oneLiner: 'Discover how much independent information images, force vectors, and multi-sensor signals contain: rank(M) = dim(col(M)).',
    formula: '\\text{rank}(M) = \\dim(\\text{col}(M)), \\quad C = 2A + B \\implies \\text{rank}([A \\mid B \\mid C]) = \\text{rank}([A \\mid B])',
    formulaDisplay: 'rank(M) = dim(col(M)),  C = 2A + B ⟹ rank([A | B | C]) = 2',
    whatIsThis:
      'The rank of a matrix is the fundamental measure of how much truly independent information it contains. In digital image collections, a collection of three images does not necessarily contain three independent visual signals: if image B is twice as bright as A (B = 2A) and image C is three times as bright (C = 3A), both images B and C are redundant. In linear algebra, flattening each 2D image into a column vector forms an image collection matrix M = [a | b | c]. Because columns b and c are scalar multiples of a, Gaussian elimination reduces the columns to a single non-zero pivot column: rank(M) = 1.',
    whyNeedIt:
      'Matrix rank connects linear algebra to data compression (SVD / PCA), signal processing, computer vision, and experimental physics. By identifying linear dependence, engineers can eliminate redundant sensors in IoT networks, compress gigapixel image databases without loss of essential structure, and determine whether multiple forces acting on a mechanical structure provide new degrees of freedom or merely repeat existing directional constraints.',
    subsections: [
      {
        title: 'Information Redundancy in 2×2 Grayscale Images',
        content:
          'Consider an image A represented by a (2×2) pixel-intensity matrix: A = [[40, 80], [120, 160]]. Suppose image B = 2A and C = 3A. Unrolling each image into a column vector yields a 4×3 collection matrix M = [vec(A) | vec(B) | vec(C)]. Because columns 2 and 3 can be constructed purely by scalar multiplication of column 1, knowing image A alone is sufficient to reconstruct both B and C. The mathematical rank of M is 1.',
        formula: 'M = \\begin{bmatrix} 40 & 80 & 120 \\\\ 80 & 160 & 240 \\\\ 120 & 240 & 360 \\\\ 160 & 320 & 480 \\end{bmatrix} \\implies \\text{rank}(M) = 1'
      },
      {
        title: 'Linear Combinations Preserve Matrix Rank',
        content:
          'If an image C is generated from existing images A and B through a linear combination C = 2A + B, does it add a new dimension to the collection? No. Because vector c lies entirely in the span(a, b), the rank of [A | B | C] equals rank([A | B]) = 2. A linear combination never increases the rank of a dataset.',
        formula: 'C = c_1 A + c_2 B \\implies \\text{rank}([A \\mid B \\mid C]) = \\text{rank}([A \\mid B]) = 2'
      },
      {
        title: 'Exact vs. Approximate Dependence in Natural Photographs',
        content:
          'In synthetic matrices, B = 2A yields exact linear dependence (rank = 1). In natural photographs of flowers or trees captured under different lighting (morning, noon ambient, direct sun), lighting shifts scale the overall luminance manifold while cast shadows introduce minor variations. Singular Value Decomposition (SVD) reveals that the first singular value σ₁ dominates with >85–95% of total variance, demonstrating that multi-lighting photos are approximately dependent (effective rank ≈ 1).',
        formula: '\\frac{\\sigma_1^2}{\\sigma_1^2 + \\sigma_2^2 + \\sigma_3^2} > 90\\% \\implies \\text{Effective Rank} \\approx 1'
      },
      {
        title: 'Physics Example 1: Forces in a 2D Plane',
        content:
          'Consider three forces acting on an object in a plane: F₁ = [2, 1]ᵀ, F₂ = [4, 2]ᵀ, and F₃ = [1, 3]ᵀ. Arranging them into matrix F = [[2, 4, 1], [1, 2, 3]], we see F₂ = 2F₁. Forces F₁ and F₂ lie along the exact same line of action in the plane. Because F₃ points in an independent direction, rank(F) = 2. In a 2D plane (ℝ²), any set of 3 or more vectors must be linearly dependent because dim(ℝ²) = 2.',
        formula: 'F = \\begin{bmatrix} 2 & 4 & 1 \\\\ 1 & 2 & 3 \\end{bmatrix}, \\quad F_2 = 2F_1 \\implies \\text{rank}(F) = 2'
      },
      {
        title: 'Physics Example 2: Multi-Sensor Signal Processing',
        content:
          'Three sensors record the displacement of an oscillating object across four time instants: S₁ = [1, 2, 3, 4]ᵀ, S₂ = [2, 4, 6, 8]ᵀ, and S₃ = [3, 6, 9, 12]ᵀ. Because S₂ = 2S₁ and S₃ = 3S₁, rank(S) = 1. Although three physical instruments are deployed, they measure only 1 independent physical signal. If the third sensor is modified to capture an independent vibration mode, rank(S) increases to 2.',
        formula: 'S_2 = 2S_1, \\, S_3 = 3S_1 \\implies \\text{rank}(S_{4 \\times 3}) = 1'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Vectorize the Observations',
        description: 'Unroll each 2D image or time-series record into a column vector v_i ∈ ℝ^m.'
      },
      {
        step: 2,
        title: 'Form the Collection Matrix',
        description: 'Stack all observations side-by-side into matrix M = [v₁ | v₂ | ... | v_n] of order m × n.'
      },
      {
        step: 3,
        title: 'Row Reduction / SVD',
        description: 'Apply Gaussian elimination to find pivot columns, or compute SVD to examine singular value decay.'
      },
      {
        step: 4,
        title: 'Interpret Information Content',
        description: 'Rank equals the number of independent signals. Any rank strictly less than n indicates redundancy.'
      }
    ],
    symbols: [
      { symbol: 'M', name: 'Collection Matrix', meaning: 'The m × n matrix containing n column observations of dimension m.' },
      { symbol: 'rank(M)', name: 'Matrix Rank', meaning: 'The dimension of the column space col(M), equal to the number of linearly independent columns.' },
      { symbol: 'span(v₁, ..., v_k)', name: 'Linear Span', meaning: 'The set of all possible linear combinations c₁v₁ + ... + c_k v_k.' },
      { symbol: 'c₁A + c₂B', name: 'Linear Combination', meaning: 'Reconstructing an image via scalar weighting and matrix addition.' },
      { symbol: 'σ_i (sigma)', name: 'Singular Values', meaning: 'Square roots of eigenvalues of MᵀM indicating independent energy distribution.' },
      { symbol: 'det([F₁, F₂])', name: '2D Minor / Determinant', meaning: 'Zero cross-product indicates collinear force vectors along the same line.' }
    ],
    additionalFormulas: [
      { label: 'Rank-Nullity Theorem', formula: '\\text{rank}(M) + \\text{nullity}(M) = n', desc: 'Dimension of column space plus dimension of kernel equals number of columns.' },
      { label: 'Linear Independence Condition', formula: 'c_1 \\vec{v}_1 + c_2 \\vec{v}_2 + c_3 \\vec{v}_3 = \\vec{0} \\implies c_1 = c_2 = c_3 = 0', desc: 'Columns are independent only if trivial combination produces zero.' },
      { label: 'Collinearity in ℝ²', formula: '\\det([\\vec{F}_1, \\vec{F}_2]) = F_{1x}F_{2y} - F_{1y}F_{2x} = 0', desc: 'Vectors are collinear if their 2×2 determinant vanishes.' },
      { label: 'SVD Energy Ratio', formula: 'E_1 = \\frac{\\sigma_1^2}{\\sum_{i} \\sigma_i^2} \\times 100\\%', desc: 'Percentage of total matrix energy captured by the dominant singular value.' }
    ],
    guidedInquiry: [
      {
        question: '1. Why does knowing Image A allow us to reconstruct B = 2A and C = 3A?',
        answer: 'Because scalar multiplication scales every pixel intensity uniformly by a constant factor. The spatial distribution and ratios between pixels remain identical, so no new visual information exists in B or C.'
      },
      {
        question: '2. Does creating image C = 2A + B increase the rank of [A | B]?',
        answer: 'No. Matrix rank measures the dimension of the subspace spanned by the columns. Since C is already an element of span(A, B), adding C does not expand the subspace dimension.'
      },
      {
        question: '3. Why are real photographs under different lighting approximately dependent rather than exactly dependent?',
        answer: 'Real light sources cast shadows and highlight specularity that introduce minor local nonlinearities. However, the underlying geometric reflectance remains constant, causing the first singular value to dominate with >85% of energy.'
      },
      {
        question: '4. Why can you not have 3 linearly independent force vectors in a 2D plane?',
        answer: 'The ambient vector space ℝ² has dimension 2. Any set of k vectors in an n-dimensional space with k > n must be linearly dependent.'
      }
    ],
    workedExample: {
      title: 'Determining Rank of M = [A | 2A | 3A]',
      input: 'A = [[40, 80], [120, 160]] unrolled to column vector a = [40, 80, 120, 160]ᵀ:',
      matrixDisplay: [
        [40, 80, 120],
        [80, 160, 240],
        [120, 240, 360],
        [160, 320, 480]
      ],
      calculation:
        'Gaussian Elimination:\n' +
        'Row 1 scaled by 1/40: [1, 2, 3]\n' +
        'Eliminate Row 2: Row 2 - 80 × Row 1 = [0, 0, 0]\n' +
        'Eliminate Row 3: Row 3 - 120 × Row 1 = [0, 0, 0]\n' +
        'Eliminate Row 4: Row 4 - 160 × Row 1 = [0, 0, 0]\n' +
        'RREF has exactly 1 non-zero pivot row: rank(M) = 1',
      output: 'The collection matrix has rank 1. Exactly 1 independent image exists; the other 2 are completely redundant.'
    },
    observations: [
      'Scalar multiplication of an image preserves spatial pattern and does not increase matrix rank.',
      'Linear combinations (C = 2A + B) create composite images that lie entirely within the existing subspace.',
      'In experimental physics, redundant sensors waste bandwidth and computational power by providing rank-1 measurements.',
      'Modifying a sensor or capturing an orthogonal signal increases rank, indicating new physical degrees of freedom.'
    ],
    applications: [
      { name: 'Low-Rank Image Compression (PCA & SVD)', desc: 'Compressing surveillance video and facial databases by storing only the dominant rank-k basis vectors.' },
      { name: 'Sensor Fusion & Fault Detection', desc: 'Detecting failed or stuck sensors in aircraft and industrial turbines by analyzing the rank of telemetry correlation matrices.' },
      { name: 'Structural Mechanics & Degree-of-Freedom Analysis', desc: 'Civil engineers compute stiffness matrix ranks to ensure structures have adequate independent load-bearing supports.' },
      { name: 'Computer Vision Photometric Stereo', desc: 'Reconstructing 3D surface normals by capturing photographs under at least 3 linearly independent lighting directions.' }
    ],
    keyTakeaways: [
      'Rank equals the number of linearly independent column observations in a dataset.',
      'Images related by scalar multiples or linear combinations are redundant and do not increase rank.',
      'Natural photos under varied lighting exhibit low effective rank (approximate dependence) dominated by the 1st singular value.',
      'In an n-dimensional physical space, at most n independent force or sensor directions can exist.'
    ]
  },

  20: {
    stepNumber: 20,
    code: '20',
    title: 'System of Linear Equations — Recovering Hidden Images (AX = b)',
    category: 'Linear Systems',
    oneLiner: 'Unmix blended digital image layers into their pristine originals by formulating and inverting the linear system AX = B.',
    formula: 'A X = B \\implies X = A^{-1} B',
    formulaDisplay:
      '\\begin{bmatrix} B_1 \\\\ B_2 \\end{bmatrix} = \\begin{bmatrix} a_{11} & a_{12} \\\\ a_{21} & a_{22} \\end{bmatrix} \\begin{bmatrix} X_1 \\\\ X_2 \\end{bmatrix} \\implies \\begin{bmatrix} X_1 \\\\ X_2 \\end{bmatrix} = \\frac{1}{a_{11}a_{22} - a_{12}a_{21}} \\begin{bmatrix} a_{22} & -a_{12} \\\\ -a_{21} & a_{11} \\end{bmatrix} \\begin{bmatrix} B_1 \\\\ B_2 \\end{bmatrix}',
    whatIsThis:
      'In digital imaging, medical diagnostics, and remote sensing, sensors frequently capture overlapping mixtures of physical layers. A system of linear equations AX = B models this blending at every single pixel. When the mixing matrix A is non-singular (det(A) ≠ 0), its inverse A⁻¹ exists and acts as an unmixing filter. By applying negative linear combinations to the mixed layers, A⁻¹ cancels out ghost artifacts and perfectly reconstructs the original hidden images X₁ and X₂.',
    whyNeedIt:
      'In dual-energy X-ray imaging, radiologists need to cleanly separate dense bone from soft tissue to detect fractures and pulmonary nodules. In chemical spectrophotometry, solutions containing multiple dyes create superimposed absorption spectra that must be unmixed to find exact chemical concentrations. Furthermore, exploring matrix singularity (det(A) = 0 and rank collapse) teaches learners why duplicate or proportional sensor readings cause irreversible information loss where unmixing is mathematically impossible.',
    subsections: [
      {
        title: 'Forward Blending (AX = B)',
        desc: 'Combine pristine images X₁ (Circle) and X₂ (Triangle) using weights: B₁ = 0.8X₁ + 0.2X₂ and B₂ = 0.3X₁ + 0.7X₂.'
      },
      {
        title: 'Inverse Unmixing (X = A⁻¹ B)',
        desc: 'Compute the inverse matrix A⁻¹ and observe how negative weights cancel the unwanted ghost layer at every pixel.'
      },
      {
        title: 'Singularity & Rank Collapse (det(A) = 0)',
        desc: 'Set identical mixtures B₁ = B₂ = 0.5X₁ + 0.5X₂ to trigger rank collapse (Rank = 1) and witness division-by-zero failure.'
      },
      {
        title: 'Matrix Sandbox & Interactive Sliders',
        desc: 'Dynamically vary all four matrix entries, monitor the determinant in real time, and unmix custom test shapes.'
      },
      {
        title: 'Real-World Medical & Chemical Imaging',
        desc: 'Explore dual-energy bone/tissue separation, chemical spectrophotometry dye unmixing, and CMYK color printing.'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Linear Layer Combination',
        description: 'Each sensor captures a linear mixture of the true source layers: B_i(x, y) = a_i1 X₁(x, y) + a_i2 X₂(x, y).'
      },
      {
        step: 2,
        title: 'Formulate Matrix System',
        description: 'Stack into the compact system A · [X₁, X₂]ᵀ = [B₁, B₂]ᵀ with mixing matrix A = [[a₁₁, a₁₂], [a₂₁, a₂₂]].'
      },
      {
        step: 3,
        title: 'Check Invertibility',
        description: 'Compute the determinant det(A) = a₁₁a₂₂ - a₁₂a₂₁. If det(A) ≠ 0, the matrix has full rank (Rank = 2) and A⁻¹ exists.'
      },
      {
        step: 4,
        title: 'Invert & Cancel Ghosts',
        description: 'Multiply both sides by A⁻¹: X = A⁻¹ B. The negative off-diagonal coefficients in A⁻¹ subtract the ghost layer from each mixture.'
      }
    ],
    symbols: [
      { symbol: 'X₁, X₂', name: 'Original Image Layers', meaning: 'Pristine ground-truth 2D matrices of pixel intensities (Circle and Triangle).' },
      { symbol: 'B₁, B₂', name: 'Mixed Observed Images', meaning: 'Composite images recorded by cameras or sensors with overlapping signals.' },
      { symbol: 'A', name: 'Mixing Matrix (2×2)', meaning: 'Coefficients specifying the percentage blend of each layer into each observation.' },
      { symbol: 'A⁻¹', name: 'Unmixing Matrix (Inverse)', meaning: 'The inverse operator that reconstructs original layers from the mixed observations.' },
      { symbol: 'det(A)', name: 'Matrix Determinant', meaning: 'The scaling factor a₁₁a₂₂ - a₁₂a₂₁; if zero, the system is singular and unsolvable.' },
      { symbol: 'Rank(A)', name: 'System Rank', meaning: 'Number of linearly independent equations; Rank = 1 indicates redundant information.' }
    ],
    additionalFormulas: [
      { label: '2×2 Matrix Inversion', formula: 'A^{-1} = \\frac{1}{ad - bc} \\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}', desc: 'Explicit formula for the inverse of a 2×2 matrix.' },
      { label: 'Unmixing Equations', formula: 'X_1 = 1.4 B_1 - 0.4 B_2, \\quad X_2 = -0.6 B_1 + 1.6 B_2', desc: 'Inverse equations for mixing matrix [[0.8, 0.2], [0.3, 0.7]].' },
      { label: 'Singularity Condition', formula: '\\det(A) = 0 \\iff a_{11}a_{22} = a_{12}a_{21}', desc: 'Proportional rows produce an infinite null space and no unique solution.' },
      { label: 'Condition Number', formula: '\\kappa(A) = \\|A\\| \\|A^{-1}\\|', desc: 'Measures numerical sensitivity; ill-conditioned matrices amplify sensor noise.' }
    ],
    guidedInquiry: [
      {
        question: '1. Why does recovering the original images require negative coefficients in the inverse matrix?',
        answer: 'Each mixed image B₁ and B₂ contains a fraction of both X₁ and X₂. To isolate X₁, we must subtract the unwanted triangle ghost contributed by X₂. The negative coefficient (-0.4 in X₁ = 1.4B₁ - 0.4B₂) provides exact destructive cancellation of the triangle layer.'
      },
      {
        question: '2. What happens visually if both mixed images are identical (B₁ = B₂)?',
        answer: 'When B₁ = B₂ = 0.5X₁ + 0.5X₂, both rows of matrix A are identical. The determinant det(A) = (0.5)(0.5) - (0.5)(0.5) = 0. The system collapses to Rank 1, meaning we have two copies of the same equation. We have 1 equation with 2 unknowns, resulting in infinitely many valid solutions and zero unique recovery.'
      },
      {
        question: '3. What happens if the mixing matrix is nearly singular (ill-conditioned)?',
        answer: 'If det(A) is very small (e.g. 0.001), the unmixing coefficients (1/det(A)) blow up into huge numbers. Even a tiny 1-pixel sensor noise or rounding difference gets magnified into extreme visual artifacts, producing blown-out or noisy reconstructions.'
      },
      {
        question: '4. How does medical dual-energy CT use AX = B in clinical practice?',
        answer: 'CT scanners pulse X-rays at 70 kVp (low energy) and 140 kVp (high energy). Calcium in bones absorbs low-energy photons much more strongly than soft tissue (water and muscle). The linear attenuation equations form a 2×2 system at every voxel, solved in real time to produce separate bone-free and tissue-free diagnostic scans.'
      }
    ],
    workedExample: {
      title: 'Unmixing Circle and Triangle at a Specific Pixel',
      input: 'At pixel (16, 16), original circle has X₁ = 200, triangle has X₂ = 50. Blending matrix A = [[0.8, 0.2], [0.3, 0.7]]:',
      matrixDisplay: [
        [0.8, 0.2],
        [0.3, 0.7]
      ],
      calculation:
        '1. Forward Mixing:\n' +
        '   B₁ = 0.8(200) + 0.2(50) = 160 + 10 = 170\n' +
        '   B₂ = 0.3(200) + 0.7(50) = 60 + 35 = 95\n\n' +
        '2. Determinant:\n' +
        '   det(A) = (0.8)(0.7) - (0.2)(0.3) = 0.56 - 0.06 = 0.50\n\n' +
        '3. Inverse Matrix A⁻¹:\n' +
        '   A⁻¹ = (1 / 0.50) · [[0.7, -0.2], [-0.3, 0.8]] = [[1.4, -0.4], [-0.6, 1.6]]\n\n' +
        '4. Unmixing Reconstruction:\n' +
        '   X₁ = 1.4(170) - 0.4(95) = 238 - 38 = 200 (Exact Circle!)\n' +
        '   X₂ = -0.6(170) + 1.6(95) = -102 + 152 = 50 (Exact Triangle!)',
      output: 'Both original pixel intensities (200 and 50) are recovered with 100% mathematical precision.'
    },
    observations: [
      'Digital image blending is a linear algebraic transformation governed by AX = B.',
      'Unmixing requires solving AX = B independently at every single pixel (x, y) across the image matrix.',
      'Negative coefficients in the inverse matrix A⁻¹ act as optical phase cancelers that eliminate ghost silhouettes.',
      'When rows of A are linearly dependent, det(A) = 0 and recovery fails completely, proving that independent information is essential for solving linear systems.'
    ],
    applications: [
      { name: 'Dual-Energy Medical Computed Tomography (DECT)', desc: 'Isolating bone fractures and kidney stones from soft organ tissues using two distinct X-ray energy spectra.' },
      { name: 'Chemical Spectrophotometry & Dye Deconvolution', desc: 'Separating overlapping chemical absorption spectra in liquid chromatography and pharmaceutical testing.' },
      { name: 'Multi-Spectral Satellite Remote Sensing', desc: 'Unmixing composite satellite pixels into percentages of vegetation, water, and urban concrete using spectral linear mixture models.' },
      { name: 'CMYK Printing & Color Separation', desc: 'Decomposing RGB screen imagery into physical Cyan, Magenta, Yellow, and Key black ink pigment densities.' }
    ],
    keyTakeaways: [
      'Image layer mixing is a forward matrix multiplication AX = B.',
      'If det(A) ≠ 0, the inverse A⁻¹ uniquely recovers original pristine images via X = A⁻¹ B.',
      'Negative unmixing coefficients are mathematically necessary to cancel ghost artifacts.',
      'If det(A) = 0, the matrix collapses to Rank 1 and unique image recovery is impossible.'
    ]
  },

  21: {
    stepNumber: 21,
    code: '21',
    title: 'Vector Norms — What is Length & Measuring Image Distance',
    category: 'Vector Norms',
    oneLiner: 'Discover what "length" truly means for vectors, explore unit balls (diamond L₁, circle L₂, square L_∞), and see how norms measure concentrated vs. distributed image defects.',
    formula: '\\|v\\|_1 = |x| + |y|, \\quad \\|v\\|_2 = \\sqrt{x^2 + y^2}, \\quad \\|v\\|_\\infty = \\max(|x|, |y|)',
    formulaDisplay: '‖v‖₁ = |x| + |y|,  ‖v‖₂ = √(x² + y²),  ‖v‖_∞ = max(|x|, |y|)',
    whatIsThis:
      'In everyday geometry, the "length" of a vector is calculated using the Pythagorean theorem: ||v||₂ = √(x² + y²). But in linear algebra, data science, and image processing, Euclidean length is only one of many ways to measure magnitude! A norm is any mathematical function that assigns a strictly positive magnitude to non-zero vectors while satisfying positive definiteness, absolute homogeneity, and the triangle inequality. Different norms measure geometry differently: L₁ produces diamond unit balls, L₂ produces circles, and L_∞ produces squares.',
    whyNeedIt:
      'Norms allow computers to measure the "distance" or difference between two digital images, high-dimensional data points, or AI predictions. In computer vision, subtracting two images produces an error matrix D = |I_mod - I_orig|. The L₁ norm measures the total cumulative pixel change (useful for sparse error detection), L₂ measures root-mean-square energy (overall visual fidelity), and L_∞ identifies the single worst peak pixel error (maximum distortion). Understanding norms explains why JPEG compression, LASSO regression, and deep learning loss functions choose specific metrics.',
    subsections: [
      {
        title: 'Module 1: What is the Length of a Vector?',
        content:
          'Begin with a 2D vector v = [3, 4]ᵀ. Its Euclidean length is 5. Doubling both components to 2v = [6, 8]ᵀ doubles the length to 10.\n' +
          'But is Euclidean distance the only way to measure vector size? This fundamental question motivates general vector norms.',
        formula: '\\|v\\|_2 = \\sqrt{x^2 + y^2}, \\quad v = \\begin{bmatrix} 3 \\\\ 4 \\end{bmatrix} \\implies \\|v\\|_2 = 5',
        equations: [
          {
            label: 'Euclidean Norm (L₂)',
            formula: '\\|\\mathbf{v}\\|_2 = \\sqrt{x^2 + y^2}',
            interpretation: 'Pythagorean straight-line hypotenuse distance from origin.'
          },
          {
            label: 'Sample Evaluation',
            formula: '\\mathbf{v} = \\begin{bmatrix} 3 \\\\ 4 \\end{bmatrix} \\implies \\|\\mathbf{v}\\|_2 = 5',
            interpretation: 'Doubling components [6, 8]ᵀ scales vector length linearly to 10.'
          }
        ]
      },
      {
        title: 'Step 2: The Three Axiomatic Norm Properties',
        content:
          'For a function N(v) to qualify as a valid norm, it must satisfy three rigorous mathematical axioms:',
        formula: '\\|X\\| \\ge 0 \\iff X \\ne \\mathbf{0}, \\quad \\|cX\\| = |c|\\|X\\|, \\quad \\|X + Y\\| \\le \\|X\\| + \\|Y\\|',
        equations: [
          {
            label: '1. Positive Definiteness',
            formula: '\\|X\\| \\ge 0 \\quad \\text{and} \\quad \\|X\\| = 0 \\iff X = \\mathbf{0}',
            interpretation: 'Only the zero vector has zero length; all non-zero vectors have positive size.'
          },
          {
            label: '2. Absolute Homogeneity',
            formula: '\\|cX\\| = |c| \\cdot \\|X\\|',
            interpretation: 'Scaling a vector by scalar c stretches its length proportionally by |c|.'
          },
          {
            label: '3. Triangle Inequality',
            formula: '\\|X + Y\\| \\le \\|X\\| + \\|Y\\|',
            interpretation: 'Direct path length between two points never exceeds the sum of indirect legs.'
          }
        ]
      },
      {
        title: 'Step 3: Unit Balls — Why L₁ is a Diamond, L₂ is a Circle, and L_∞ is a Square',
        content:
          'A closed unit ball contains all vectors satisfying ‖v‖ ≤ 1. Changing the norm reshapes the boundary geometry:',
        formula: '\\{ v \\in \\mathbb{R}^2 \\mid \\|v\\|_p \\le 1 \\}: \\quad L_1 \\to \\text{Diamond}, \\quad L_2 \\to \\text{Circle}, \\quad L_\\infty \\to \\text{Square}',
        equations: [
          {
            label: 'L₁ Unit Ball (Diamond)',
            formula: '\\|\\mathbf{v}\\|_1 = |x| + |y| = 1',
            interpretation: 'Quadrant 1 forms line x + y = 1; mirroring across quadrants creates a Diamond.'
          },
          {
            label: 'L₂ Unit Ball (Circle)',
            formula: '\\|\\mathbf{v}\\|_2 = \\sqrt{x^2 + y^2} = 1 \\implies x^2 + y^2 = 1',
            interpretation: 'Classical Cartesian equation of a unit Circle of radius 1.'
          },
          {
            label: 'L∞ Unit Ball (Square)',
            formula: '\\|\\mathbf{v}\\|_\\infty = \\max(|x|, |y|) = 1',
            interpretation: 'Bounds |x| ≤ 1 and |y| ≤ 1 simultaneously, enclosing a Square with corners (±1, ±1).'
          }
        ]
      },
      {
        title: 'Activity: Measuring Image Changes (One Large vs. Four Small Errors)',
        content:
          'Compare Modification 1 (single center pixel +80) against Modification 2 (four pixels +20 each). Both share the exact same L₁ norm of 80, yet differ dramatically in peak and RMS metrics!',
        formula: '\\Delta_1 = [80, 0, ..., 0] \\implies \\|D\\|_1 = 80, \\, \\|D\\|_2 = 80, \\, \\|D\\|_\\infty = 80',
        equations: [
          {
            label: 'Concentrated Error (1 × +80)',
            formula: '\\|D\\|_1 = 80, \\quad \\|D\\|_2 = 80, \\quad \\|D\\|_\\infty = 80',
            interpretation: 'Single severe impulse spike yields identical L₁, L₂, and L∞ values.'
          },
          {
            label: 'Distributed Error (4 × +20)',
            formula: '\\|D\\|_1 = 80, \\quad \\|D\\|_2 = 40, \\quad \\|D\\|_\\infty = 20',
            interpretation: 'Spreading the same total error across 4 pixels halves L₂ and quarters L∞.'
          }
        ]
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Vectorize or Flatten Observations',
        description: 'Represent vectors v = [x, y]ᵀ or unroll 2D image difference matrices into column vectors D ∈ ℝ^n.'
      },
      {
        step: 2,
        title: 'Choose the Metric Norm',
        description: 'Select L₁ for absolute sum / sparsity, L₂ for Euclidean magnitude / RMS energy, or L_∞ for peak worst-case error.'
      },
      {
        step: 3,
        title: 'Compute Component Sums',
        description: 'Sum absolute components (|x| + |y|), sum squares (√(x² + y²)), or find the maximum element (max |x_i|).'
      },
      {
        step: 4,
        title: 'Interpret Visual Error Geometry',
        description: 'Compare L₁ vs L₂ vs L_∞: identical L₁ with lower L_∞ proves the error is distributed; equal L₁ and L_∞ proves concentrated defect.'
      }
    ],
    symbols: [
      { symbol: '‖v‖₁', name: 'L₁ Norm (Manhattan / Taxicab)', meaning: 'Sum of absolute coordinates: |x| + |y|. Unit ball is a diamond.' },
      { symbol: '‖v‖₂', name: 'L₂ Norm (Euclidean Distance)', meaning: 'Standard geometric length: √(x² + y²). Unit ball is a circle.' },
      { symbol: '‖v‖_∞', name: 'L_∞ Norm (Chebyshev / Max)', meaning: 'Largest absolute coordinate: max(|x|, |y|). Unit ball is a square.' },
      { symbol: 'N(X + Y) ≤ N(X) + N(Y)', name: 'Triangle Inequality', meaning: 'The length of the direct vector path cannot exceed the sum of detour legs.' },
      { symbol: 'N(cX) = |c|·N(X)', name: 'Absolute Homogeneity', meaning: 'Scaling a vector by c stretches its length by exactly |c|.' },
      { symbol: 'D = |I_mod − I_orig|', name: 'Pixel Difference Matrix', meaning: 'Absolute pixel-by-pixel intensity error between baseline and altered images.' }
    ],
    additionalFormulas: [
      { label: 'General Lp Norm Definition', formula: '\\|v\\|_p = \\left( \\sum_{i=1}^n |v_i|^p \\right)^{1/p}', desc: 'Generalized p-norm family for p ≥ 1.' },
      { label: 'Norm Equivalence in ℝⁿ', formula: '\\|v\\|_\\infty \\le \\|v\\|_2 \\le \\|v\\|_1 \\le \\sqrt{n} \\|v\\|_2 \\le n \\|v\\|_\\infty', desc: 'Topological equivalence: all norms bound each other within constant geometric factors in finite dimensions.' },
      { label: 'Cauchy-Schwarz Inequality', formula: '|\\vec{u} \\cdot \\vec{v}| \\le \\|\\vec{u}\\|_2 \\|\\vec{v}\\|_2', desc: 'Upper bound on inner product yielding the Euclidean triangle inequality.' },
      { label: 'Peak Signal-to-Noise Ratio (PSNR)', formula: '\\text{PSNR} = 10 \\log_{10}\\left(\\frac{255^2}{\\frac{1}{mn}\\|D\\|_2^2}\\right)', desc: 'Standard visual quality metric inversely proportional to squared L₂ error.' }
    ],
    workedExample: {
      title: 'Comparing One Large Error vs Four Small Errors on 3×3 Image',
      input: 'Original image is uniform 40 across all 9 pixels. We compare two distinct modifications:',
      matrixDisplay: [
        [0, 20, 0],
        [20, 0, 20],
        [0, 20, 0]
      ],
      calculation:
        'Case 1: Single Center Pixel +80:\n' +
        '   Difference Vector: [0, 0, 0, 0, 80, 0, 0, 0, 0]ᵀ\n' +
        '   L₁ Norm = |80| = 80\n' +
        '   L₂ Norm = √(80²) = 80\n' +
        '   L_∞ Norm = max(80) = 80\n\n' +
        'Case 2: Four Cross Pixels +20 Each:\n' +
        '   Difference Vector: [0, 20, 0, 20, 0, 20, 0, 20, 0]ᵀ\n' +
        '   L₁ Norm = 20 + 20 + 20 + 20 = 80\n' +
        '   L₂ Norm = √(20² + 20² + 20² + 20²) = √(4 × 400) = √1600 = 40\n' +
        '   L_∞ Norm = max(20, 20, 20, 20) = 20\n\n' +
        'Hierarchy: Case 1 has L₁ = L₂ = L_∞ = 80. Case 2 has L₁ > L₂ > L_∞ (80 > 40 > 20).',
      output: 'Both modifications have the exact same L₁ error (80), but Case 2 has half the Euclidean error (40) and one-quarter the peak error (20).'
    },
    observations: [
      'The Euclidean length ||v||₂ = √(x² + y²) is the straight-line hypotenuse given by Pythagoras.',
      'A norm must satisfy positive definiteness (only zero vector has length 0), homogeneity (linear scaling), and triangle inequality.',
      'Functions like x² + y² fail homogeneity, while |x + y| and |xy| fail positive definiteness because non-zero vectors can evaluate to 0.',
      'Unit balls are not always circular: L₁ produces a diamond, L₂ a circle, and L_∞ a square.',
      'Different norms distinguish between concentrated and distributed image errors: identical L₁ with lower L₂ and L_∞ reveals distributed changes.'
    ],
    applications: [
      { name: 'JPEG & Wavelet Lossy Compression', desc: 'Using L₂ and L₁ frequency coefficient thresholds to discard imperceptible image data while maintaining high PSNR.' },
      { name: 'LASSO Regression & Compressed Sensing', desc: 'L₁ regularization drives coefficients to exact zero, selecting sparse feature subsets and reconstructing images from minimal sensor measurements.' },
      { name: 'Adversarial Attack Robustness (L_∞ Perturbations)', desc: 'Testing AI computer vision models against imperceptible adversarial perturbations bounded within an L_∞ epsilon square.' },
      { name: 'Robot Motion Planning (Manhattan vs Euclidean Grid)', desc: 'Calculating grid navigation costs: L₁ for street grid taxi routes, L₂ for drone flight paths, and L_∞ for simultaneous multi-axis CNC machine movement.' }
    ],
    keyTakeaways: [
      'A vector norm assigns a non-negative magnitude satisfying positive definiteness, homogeneity, and triangle inequality.',
      'Unit balls {v | ||v|| ≤ 1} change geometry: diamond for L₁, circle for L₂, and square for L_∞.',
      'L₁ measures total absolute error budget, L₂ measures root-mean-square energy, and L_∞ measures peak outlier distortion.',
      'Two different image modifications can have identical L₁ norm (80), yet completely different visual character (concentrated spike vs distributed blur).'
    ]
  },
  22: {
    stepNumber: 22,
    code: '22',
    title: 'QR Decomposition — Orthogonality, Gram–Schmidt & Image Reconstruction',
    category: 'QR Decomposition',
    oneLiner: 'Factorize matrices into orthonormal columns $Q$ and upper-triangular weights $R$ to resolve vectors and reconstruct grayscale images.',
    formula: 'A = Q R, \\quad Q^T Q = I, \\quad \\vec{u}_k = \\vec{a}_k - \\sum_{j < k} \\text{proj}_{\\vec{u}_j}(\\vec{a}_k)',
    formulaDisplay: 'A = QR,  Q^T Q = I,  u_k = a_k - ∑ proj_{u_j}(a_k)',
    whatIsThis:
      'QR Decomposition is a cornerstone matrix factorization that expresses any matrix $A$ as the product of an orthogonal matrix $Q$ (with mutually perpendicular unit columns) and an upper-triangular matrix $R$. While standard coordinate axes $(1, 0)$ and $(0, 1)$ are perpendicular, arbitrary data vectors in computer vision and machine learning rarely are. The Gram–Schmidt process systematically strips away redundant parallel shadows, yielding an orthonormal basis $Q$ and reconstruction weights $R$.',
    whyNeedIt:
      'Perpendicular unit vectors eliminate numerical instability and redundancy. In digital image processing, a grayscale pixel matrix can be decomposed into an orthonormal spatial feature basis $Q$ and mixing weights $R$, answering the foundational question: "Can an image be represented using perpendicular unit vectors and perfectly reconstructed?" Yes! QR decomposition is also the computational engine behind numerically stable linear least-squares regression, ray optics reflections, and eigenvalue algorithms.',
    subsections: [
      {
        title: 'Module 1: What Does Perpendicular Mean? (Orthogonality)',
        content:
          'Two vectors $\\vec{a}$ and $\\vec{b}$ are perpendicular (orthogonal) if and only if their inner dot product is exactly zero: $\\vec{a} \\cdot \\vec{b} = a_x b_x + a_y b_y = 0$. They form an exact $90^\\circ$ angle and have zero mutual correlation.',
        points: [
          'Sample Vectors: $\\vec{a} = [3, 1]^T$ and $\\vec{b} = [-1, 3]^T$.',
          'Inner Product: $(3)(-1) + (1)(3) = -3 + 3 = 0$.',
          'Geometric Meaning: Angle is $\\theta = 90^\\circ$. Neither vector casts any shadow or projection onto the other.'
        ],
        formula: '\\vec{a} \\cdot \\vec{b} = 0 \\iff \\theta = 90^\\circ'
      },
      {
        title: 'Module 2: Vector Projection & Orthogonal Decomposition',
        content:
          'To determine how much of vector $\\vec{b}$ lies along base vector $\\vec{a}$, we compute the orthogonal projection $\\text{proj}_{\\vec{a}}(\\vec{b})$. The perpendicular remainder $\\vec{b}_\\perp$ forms an exact right triangle.',
        points: [
          'Parallel Projection: $\\text{proj}_{\\vec{a}}(\\vec{b}) = \\frac{\\vec{a}^T \\vec{b}}{\\vec{a}^T \\vec{a}} \\vec{a} = \\frac{9}{10} [3, 1]^T = [2.7, 0.9]^T$.',
          'Perpendicular Remainder: $\\vec{b}_\\perp = \\vec{b} - \\text{proj}_{\\vec{a}}(\\vec{b}) = [2, 3]^T - [2.7, 0.9]^T = [-0.7, 2.1]^T$.',
          'Orthogonal Sum: $\\vec{b} = \\text{proj}_{\\vec{a}}(\\vec{b}) + \\vec{b}_\\perp$ with $\\text{proj}_{\\vec{a}}(\\vec{b}) \\cdot \\vec{b}_\\perp = 0$.'
        ],
        formula: '\\vec{b} = \\text{proj}_{\\vec{a}}(\\vec{b}) + \\vec{b}_\\perp, \\quad \\vec{b}_\\perp \\cdot \\vec{a} = 0'
      },
      {
        title: 'Module 3: Gram–Schmidt Orthogonalization (2D & 3D)',
        content:
          'Given linearly independent vectors $\\vec{a}_1, \\vec{a}_2, \\dots$, Gram–Schmidt constructs mutually perpendicular directions $\\vec{u}_k$ by subtracting prior projections, then scales each to unit length $\\hat{q}_k$.',
        points: [
          'Step 1 (First Axis): $\\vec{u}_1 = \\vec{a}_1 = [2, 1]^T$.',
          'Step 2 (Subtract Projection): $\\vec{u}_2 = \\vec{a}_2 - \\text{proj}_{\\vec{u}_1}(\\vec{a}_2) = [1, 2]^T - [1.6, 0.8]^T = [-0.6, 1.2]^T$.',
          'Step 3 (3D Mutual Orthogonality): $\\vec{u}_3 = \\vec{a}_3 - \\text{proj}_{\\vec{u}_1}(\\vec{a}_3) - \\text{proj}_{\\vec{u}_2}(\\vec{a}_3)$.',
          'Step 4 (Normalize): $\\hat{q}_k = \\frac{\\vec{u}_k}{\\|\\vec{u}_k\\|}$, yielding unit length $\\|\\hat{q}_k\\| = 1$.'
        ],
        formula: '\\vec{u}_k = \\vec{a}_k - \\sum_{j < k} \\text{proj}_{\\vec{u}_j}(\\vec{a}_k), \\quad \\hat{q}_k = \\frac{\\vec{u}_k}{\\|\\vec{u}_k\\|}'
      },
      {
        title: 'Module 4: Matrix Factorization A = QR & Verification',
        content:
          'Arranging the orthonormal unit vectors as columns forms matrix $Q$. Because columns are orthonormal, $Q^T Q = I$. Upper-triangular matrix $R = Q^T A$ stores the projection coefficients.',
        points: [
          'Orthonormal Transpose: $Q^T Q = I \\implies Q^{-1} = Q^T$.',
          'Triangular Coordinates: $R_{ij} = \\hat{q}_i^T \\vec{a}_j$ for $i \\le j$, with exact zeros below the diagonal.',
          'Exact Reproduction: Matrix multiplication $Q \\times R = A$ recovers original columns with zero error.'
        ],
        formula: 'A = Q R \\quad (Q^T Q = I, \\; R = Q^T A)'
      },
      {
        title: 'Module 5: Representing Digital Images with Perpendicular Vectors',
        content:
          'A digital grayscale image is a 2D matrix $A \\in \\mathbb{R}^{m \\times n}$. Decomposing $A = Q \\times R$ yields orthogonal spatial feature directions $Q$ and intensity mixing weights $R$.',
        points: [
          'Central Question: Can an image be represented using perpendicular unit vectors and reconstructed? YES!',
          'Zero Redundancy: Columns of $Q$ have zero mutual correlation ($\\hat{q}_i \\cdot \\hat{q}_j = 0$).',
          'Lossless Recovery: Multiplying $A_{\\text{recon}} = Q \\times R$ reconstructs all pixels with 100% fidelity ($\\Delta = 0.00$).'
        ],
        formula: 'A_{\\text{image}} = Q R \\implies A_{\\text{recon}} = Q R \\quad (\\Delta = 0.00)'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Check Linear Independence',
        description: 'Verify that column vectors $\\{\\vec{a}_1, \\vec{a}_2, \\dots, \\vec{a}_n\\}$ are linearly independent and span the column space.'
      },
      {
        step: 2,
        title: 'Subtract Parallel Projections',
        description: 'For each vector $\\vec{a}_k$, subtract projections onto all previous orthogonal vectors: $\\vec{u}_k = \\vec{a}_k - \\sum_{j < k} \\text{proj}_{\\vec{u}_j}(\\vec{a}_k)$.'
      },
      {
        step: 3,
        title: 'Normalize to Unit Vectors',
        description: 'Divide each orthogonal direction by its Euclidean norm: $\\hat{q}_k = \\frac{\\vec{u}_k}{\\|\\vec{u}_k\\|}$, ensuring $\\|\\hat{q}_k\\| = 1$.'
      },
      {
        step: 4,
        title: 'Assemble Q and R Matrices',
        description: 'Pack $\\hat{q}_k$ into $Q$ and projection weights into upper-triangular $R$ ($R_{ij} = \\hat{q}_i^T \\vec{a}_j$), yielding $A = Q \\times R$.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'Original Matrix', meaning: 'The input matrix or digital image whose columns are to be decomposed: $A \\in \\mathbb{R}^{m \\times n}$.' },
      { symbol: 'Q', name: 'Orthonormal Basis Matrix', meaning: 'Matrix of mutually perpendicular unit columns satisfying $Q^T Q = I$.' },
      { symbol: 'R', name: 'Upper-Triangular Matrix', meaning: 'Triangular matrix storing projection lengths ($R_{ij} = \\hat{q}_i^T \\vec{a}_j$) with zeros below the diagonal.' },
      { symbol: '\\text{proj}_{\\vec{a}}(\\vec{b})', name: 'Orthogonal Projection', meaning: 'Parallel component of $\\vec{b}$ cast onto $\\vec{a}$: $\\frac{\\vec{a}^T \\vec{b}}{\\vec{a}^T \\vec{a}} \\vec{a}$.' },
      { symbol: '\\vec{b}_\\perp', name: 'Orthogonal Complement', meaning: 'Perpendicular remainder vector $\\vec{b} - \\text{proj}_{\\vec{a}}(\\vec{b})$ strictly perpendicular to $\\vec{a}$.' },
      { symbol: '\\vec{a} \\cdot \\vec{b}', name: 'Dot Product', meaning: 'Inner product evaluating to zero if and only if two vectors form an exact $90^\\circ$ angle.' }
    ],
    additionalFormulas: [
      { label: 'Gram-Schmidt General Step', formula: '\\vec{u}_k = \\vec{a}_k - \\sum_{j < k} \\text{proj}_{\\vec{u}_j}(\\vec{a}_k)', desc: 'Recursive projection subtraction for the k-th orthogonal vector.' },
      { label: 'Orthonormal Property', formula: 'Q^T Q = I \\implies Q^{-1} = Q^T', desc: 'The transpose of an orthonormal square matrix is its exact inverse.' },
      { label: 'Upper-Triangular Inversion', formula: 'R = Q^T A', desc: 'Left-multiplying A by Q^T isolates R because Q^T Q = I.' },
      { label: 'Linear Least Squares Solution', formula: 'A \\vec{x} = \\vec{b} \\implies R \\vec{x} = Q^T \\vec{b}', desc: 'Direct back-substitution solver without calculating normal equations.' }
    ],
    workedExample: {
      title: 'Gram–Schmidt Orthogonalization of A = [[2, 1], [1, 2]]',
      input: 'Column vectors a₁ = [2, 1]ᵀ and a₂ = [1, 2]ᵀ:',
      matrixDisplay: [
        [2, 1],
        [1, 2]
      ],
      calculation:
        '1. First orthogonal vector: u₁ = a₁ = [2, 1]ᵀ\n' +
        '   Norm: ||u₁|| = √(2² + 1²) = √5 ≈ 2.2361\n' +
        '   Unit vector: q₁ = [2/√5, 1/√5]ᵀ ≈ [0.8944, 0.4472]ᵀ\n\n' +
        '2. Second orthogonal vector: subtract projection of a₂ onto u₁:\n' +
        '   u₁ᵀ a₂ = (2)(1) + (1)(2) = 4\n' +
        '   u₁ᵀ u₁ = 5\n' +
        '   proj_{u₁}(a₂) = (4/5) [2, 1]ᵀ = [1.6, 0.8]ᵀ\n' +
        '   u₂ = [1, 2]ᵀ - [1.6, 0.8]ᵀ = [-0.6, 1.2]ᵀ\n' +
        '   Check: u₁ · u₂ = 2(-0.6) + 1(1.2) = 0 ✓\n' +
        '   Norm: ||u₂|| = √((-0.6)² + 1.2²) = √1.8 ≈ 1.3416\n' +
        '   Unit vector: q₂ = u₂ / ||u₂|| ≈ [-0.4472, 0.8944]ᵀ\n\n' +
        '3. Assemble Q and R:\n' +
        '   Q = [[0.8944, -0.4472], [0.4472, 0.8944]]\n' +
        '   R = [[2.2361, 1.7889], [0, 1.3416]]\n' +
        '   Q × R = [[2.00, 1.00], [1.00, 2.00]] = A ✓',
      output: 'Matrix A is factored into orthonormal Q (Qᵀ Q = I) and upper-triangular R with exact reconstruction.'
    },
    observations: [
      'Two vectors are perpendicular if and only if their inner dot product $\\vec{a} \\cdot \\vec{b} = 0$.',
      'Vector projection decomposes any vector into $\\vec{b} = \\text{proj}_{\\vec{a}}(\\vec{b}) + \\vec{b}_\\perp$, where $\\vec{b}_\\perp$ is strictly perpendicular to $\\vec{a}$.',
      'Gram–Schmidt converts any set of independent vectors into a mutually orthogonal basis by subtracting prior projections.',
      'Normalizing the orthogonal vectors produces orthonormal matrix $Q$ where $Q^T Q = I$ and $Q^{-1} = Q^T$.',
      'Upper-triangular matrix $R$ stores the projection coefficients, ensuring multiplication $Q \\times R = A$ recovers the exact original matrix.',
      'Grayscale digital images can be completely represented and losslessly reconstructed using perpendicular unit column vectors (reconstruction error $\\Delta = 0.00$).'
    ],
    applications: [
      { name: 'Linear Least Squares & Regression', desc: 'Solving overdetermined systems Ax = b stably via Rx = Qᵀ b without squaring condition numbers in normal equations.' },
      { name: 'Computer Graphics & Optics Ray Tracing', desc: 'Decomposing incident light rays into parallel surface components and perpendicular normal reflections.' },
      { name: 'Eigenvalue QR Algorithm', desc: 'Iteratively computing A_{k+1} = R_k Q_k to determine all eigenvalues and eigenvectors of general matrices.' },
      { name: 'Image & Video Feature Orthogonalization', desc: 'Constructing non-redundant spatial bases for texture analysis, signal compression, and PCA/SVD preprocessing.' }
    ],
    keyTakeaways: [
      'Orthogonal vectors have zero dot product and zero redundant mutual projection.',
      'Vector projection resolves any vector into parallel and perpendicular components.',
      'Gram–Schmidt sequentially strips out parallel shadows to build an orthonormal coordinate frame.',
      'QR decomposition ($A = QR$) represents any matrix or image as an orthonormal basis $Q$ scaled by triangular weights $R$.'
    ]
  },
  23: {
    stepNumber: 23,
    code: '23',
    title: 'How Different Are Two QR Codes? Exploring Matrix Norms',
    category: 'QR Codes & Matrix Norms',
    oneLiner: 'Quantify differences between 2D binary QR matrices using entrywise matrix norms ($L_1$, $L_2$, $L_{\\max}$) and discover why numerical distance does not equal lost information.',
    formula: 'D = A - B, \\quad \\|D\\|_1 = \\sum_{i,j} |D_{ij}|, \\quad \\|D\\|_2 = \\sqrt{\\sum_{i,j} D_{ij}^2}, \\quad \\|D\\|_{\\max} = \\max_{i,j} |D_{ij}|',
    formulaDisplay: 'D = A - B,  ||D||_1 = ∑ |D_ij|,  ||D||_2 = √(∑ D_ij²),  ||D||_max = max |D_ij|',
    whatIsThis:
      'This module explores how information is stored in binary matrices (0 = white, 1 = black) and how linear algebra measures the distance between two 2D patterns. Starting with a 5×5 dot matrix and scaling to standard 21×21 QR codes for words like "HELLO" and "WORLD", we compute the difference matrix $D = A - B$ and evaluate three fundamental entrywise matrix norms: $L_1$ (Hamming distance of differing squares), $L_2$ (Frobenius root-mean-square norm), and $L_{\\max}$ (Chebyshev peak mismatch). Furthermore, we simulate module corruption to reveal why matrix norms measure geometric distance rather than semantic content, thanks to Reed-Solomon error correction.',
    whyNeedIt:
      'In digital communications, computer vision, and machine learning, matrices frequently represent discrete patterns, binary masks, or compressed barcodes. Matrix norms allow engineers to quantify perceptual difference, noise levels, and transmission bit errors. Crucially, QR codes embody error-tolerant encoding: understanding the gap between matrix distance and decodable information illustrates the power of error-correcting codes in modern technology.',
    subsections: [
      {
        title: 'Step 1: From Dots to Data (5×5 Binary Grid)',
        content:
          'A digital image is a matrix of numbers. In a binary monochrome grid, every pixel is either black (1) or white (0). An interactive 5×5 grid represents 25 bits of information where simple shapes (X, O, L, +) map directly to structured matrices.',
        points: [
          'Binary Mapping: 1 = Black (light absorbed / inked module), 0 = White (light reflected).',
          'Matrix Size: $5 \\times 5 = 25$ total binary entries.',
          'State Mutation: Toggling any visual square immediately updates entry $A[i, j] \\in \\{0, 1\\}$.'
        ],
        formula: 'A \\in \\{0, 1\\}^{5 \\times 5}, \\quad A_{ij} \\in \\{0, 1\\}'
      },
      {
        title: 'Step 2: From Words to QR Matrices (21×21 Modules)',
        content:
          'A QR (Quick Response) code uses a structured 2D arrangement of black and white squares to encode text, URLs, and data. Smallest standard QR codes (Version 1) contain exactly $21 \\times 21 = 441$ modules.',
        points: [
          'Standard Version 1 Parameters: $21 \\times 21$ grid, Byte encoding mode, Error Correction Level M (~15% recovery), Mask Pattern 0.',
          'Structural Invariants: Corner Finder Patterns ($7 \\times 7$ squares) and Timing Patterns remain fixed across different messages to aid scanner orientation.',
          'Payload Variability: Data and Reed-Solomon parity codewords change dramatically between words like "HELLO" and "WORLD".'
        ],
        formula: 'A, B \\in \\{0, 1\\}^{21 \\times 21}, \\quad \\text{Modules} = 441'
      },
      {
        title: 'Step 3: Measuring the Difference Using Matrix Norms',
        content:
          'To quantify how different two QR codes are, we subtract their binary matrices to form the difference matrix $D = A - B$. Because entries are binary, $D_{ij} \\in \\{-1, 0, +1\\}$.',
        formula: 'D = A - B, \\quad \\|D\\|_1 = \\sum |D_{ij}|, \\quad \\|D\\|_2 = \\sqrt{\\|D\\|_1}, \\quad \\|D\\|_{\\max} = \\max |D_{ij}|',
        equations: [
          {
            label: 'Difference Matrix',
            formula: 'D = A - B, \\quad D_{ij} \\in \\{-1, 0, +1\\}',
            interpretation: '+1 if A is black and B is white; −1 if inverted; 0 where modules match.'
          },
          {
            label: 'Entrywise L₁ Norm (Hamming Count)',
            formula: '\\|D\\|_1 = \\sum_{i,j} |D_{ij}|',
            interpretation: 'Directly counts the exact total number of differing QR squares.'
          },
          {
            label: 'Frobenius Norm (L₂)',
            formula: '\\|D\\|_2 = \\sqrt{\\sum_{i,j} D_{ij}^2} = \\sqrt{\\|D\\|_1}',
            interpretation: 'Because (±1)² = 1, the Frobenius norm simplifies cleanly to √‖D‖₁.'
          },
          {
            label: 'Chebyshev Max Norm (L∞)',
            formula: '\\|D\\|_{\\max} = \\max_{i,j} |D_{ij}|',
            interpretation: 'Evaluates to 1 whenever at least one square differs, or 0 if identical.'
          }
        ]
      },
      {
        title: 'Step 4: Mutating Words & Flipping QR Modules (Error Correction)',
        content:
          'Changing one letter flips dozens of modules due to polynomial division and masking, yet Reed-Solomon error correction recovers the original message even when multiple squares are damaged.',
        formula: '\\|D\\|_1 = k, \\quad \\|D\\|_2 = \\sqrt{k}, \\quad \\text{Decodable if } k \\le \\text{Capacity}',
        equations: [
          {
            label: 'Corruption Norms (k Flips)',
            formula: '\\|D\\|_1 = k, \\quad \\|D\\|_2 = \\sqrt{k}',
            interpretation: 'Flipping k modules adds +1 per square to L₁ and scales Frobenius norm by √k.'
          },
          {
            label: 'Reed-Solomon Readability Condition',
            formula: 'k \\le \\text{Capacity} \\; (\\approx 15\\% \\text{ at Level M})',
            interpretation: 'Matrix norms measure geometric distortion; parity codes preserve semantic data.'
          }
        ]
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Encode Messages into 21×21 Binary Matrices',
        description: 'Text strings (e.g., "HELLO" and "WORLD") are converted to standardized Version 1 QR codes with identical error correction (Level M) and mask pattern 0.'
      },
      {
        step: 2,
        title: 'Compute Difference Matrix D = A - B',
        description: 'Perform entrywise subtraction between matrix $A$ and matrix $B$. Differing entries take values $+1$ or $-1$, while matching entries evaluate to $0$.'
      },
      {
        step: 3,
        title: 'Calculate Entrywise Matrix Norms',
        description: 'Sum absolute differences for $\\|D\\|_1$ (Hamming count), take the square root of squared sum for Frobenius $\\|D\\|_2$, and determine the maximum entry for $\\|D\\|_{\\max}$.'
      },
      {
        step: 4,
        title: 'Simulate Noise & Evaluate Readability',
        description: 'Flip individual data modules or clusters to observe real-time norm inflation, and run a Reed-Solomon QR decoder to test if the original message remains intact.'
      }
    ],
    symbols: [
      { symbol: 'A', name: 'Base QR Matrix', meaning: '21×21 binary matrix corresponding to first message (e.g. "HELLO"), $A_{ij} \\in \\{0, 1\\}$.' },
      { symbol: 'B', name: 'Comparison QR Matrix', meaning: '21×21 binary matrix corresponding to second message (e.g. "WORLD"), $B_{ij} \\in \\{0, 1\\}$.' },
      { symbol: 'D', name: 'Difference Matrix', meaning: 'Entrywise difference $D = A - B$ with entries $D_{ij} \\in \\{-1, 0, +1\\}$.' },
      { symbol: '\\|D\\|_1', name: 'Entrywise L1 Norm', meaning: 'Sum of absolute differences $\\sum |D_{ij}|$, directly equal to the number of mismatched squares.' },
      { symbol: '\\|D\\|_2', name: 'Frobenius Norm', meaning: 'Root sum of squared differences $\\sqrt{\\sum D_{ij}^2} = \\sqrt{\\|D\\|_1}$.' },
      { symbol: '\\|D\\|_{\\max}', name: 'Chebyshev Max Norm', meaning: 'Maximum absolute entry $\\max |D_{ij}|$, evaluating to 1 for any mismatch, 0 for identity.' },
      { symbol: 'k', name: 'Corrupted Modules Count', meaning: 'The count of manually flipped or noisy squares in the modified QR matrix.' }
    ],
    additionalFormulas: [
      { label: 'Hamming Distance Equivalence', formula: '\\text{Hamming}(A, B) = \\|A - B\\|_1 = \\sum_{i,j} |A_{ij} - B_{ij}|', desc: 'For binary alphabets, the L1 norm is identical to the classical Hamming distance.' },
      { label: 'Binary Frobenius Identity', formula: '\\|D\\|_F = \\sqrt{\\|D\\|_1}', desc: 'Because (-1)² = 1² = 1 and 0² = 0, the sum of squares equals the sum of absolute values.' },
      { label: 'Relative Difference Ratio', formula: '\\rho = \\frac{\\|D\\|_1}{N^2} \\times 100\\%', desc: 'Percentage of total matrix modules that disagree between two QR codes (N = 21, N² = 441).' },
      { label: 'Reed-Solomon Error Bound', formula: '2t + s \\le n - k', desc: 'Error correction capacity where t errors and s erasures can be corrected within parity budget.' }
    ],
    workedExample: {
      title: 'Comparing QR Matrices of "HELLO" vs "WORLD"',
      input: 'Two 21×21 QR codes generated with Version 1, Level M, Mask 0:',
      matrixDisplay: [
        [1, 0, '…', 1],
        [0, 1, '…', 0],
        ['⋮', '⋮', '⋱', '⋮'],
        [1, 1, '…', 0]
      ],
      calculation:
        '1. Total module count: 21 × 21 = 441 modules.\n\n' +
        '2. Difference Matrix D = A - B:\n' +
        '   - Positions where both are black: D_ij = 1 - 1 = 0\n' +
        '   - Positions where both are white: D_ij = 0 - 0 = 0\n' +
        '   - Positions where HELLO is black and WORLD is white: D_ij = 1 - 0 = +1\n' +
        '   - Positions where HELLO is white and WORLD is black: D_ij = 0 - 1 = -1\n\n' +
        '3. Compute Norms:\n' +
        '   - Differing modules count = 196 squares\n' +
        '   - L1 Norm: ||D||₁ = ∑ |D_ij| = 196\n' +
        '   - L2 Norm: ||D||₂ = √(∑ D_ij²) = √196 = 14.00\n' +
        '   - L_max Norm: ||D||_max = max |D_ij| = 1\n' +
        '   - Mismatch percentage: (196 / 441) × 100% ≈ 44.4%',
      output: 'Both QR codes differ by 196 modules (||D||₁ = 196, ||D||₂ = 14.00, ||D||_max = 1).'
    },
    observations: [
      'Finder and timing patterns are identical between both QR codes because they are standard structural fixtures.',
      'The L1 norm directly counts the exact number of differing squares between two binary matrices.',
      'Because entries are binary, the Frobenius L2 norm is always exactly the square root of the L1 norm: ||D||₂ = √||D||₁.',
      'The L_max norm is always 1 whenever at least one square differs, regardless of whether 1 module or 300 modules differ.',
      'Changing a single letter (e.g. HELLO → HELLP) alters dozens of squares due to Reed-Solomon parity polynomials and masking.',
      'A larger matrix norm does not necessarily mean greater loss of encoded information: QR error correction can decode corrupted matrices up to its recovery limit.'
    ],
    applications: [
      'Barcode & QR Code Scanning',
      'Optical Character Recognition (OCR)',
      'Digital Image Watermarking & Tamper Detection',
      'Hamming Distance & Bit Error Rate in Telecommunications',
      'Error-Correcting Codes (Reed-Solomon, LDPC)',
      'Perceptual Image Hashing & Duplicate Detection'
    ],
    keyTakeaways: [
      'Binary matrices store digital visual patterns where 1 represents black and 0 represents white.',
      'The difference matrix D = A - B captures entrywise discrepancies with values in {-1, 0, +1}.',
      'The L1 norm measures total mismatched squares, L2 measures root energy, and L_max measures peak deviation.',
      'Matrix norms measure numerical/spatial distance, whereas error correction protects semantic information.'
    ]
  },

  24: {
    stepNumber: 24,
    code: '24',
    title: 'RubikLens — Cube Transformations & Rotation Matrices',
    category: 'Transformations',
    oneLiner: 'Represent a 3×3 Rubik’s Cube as six numerical matrices, track face rotations via 2×2 coordinate transformations, compare with cyclic sticker orbits, and verify order-4 periodicity (R⁴ = I).',
    formula: "C' = R(-90^\\circ) C, \\quad R(-90^\\circ) = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}, \\quad R^4 = I, \\quad R^{-1} = R^3 = R^T",
    formulaDisplay: "C' = R(-90°)C,  R(-90°) = [[0, 1], [-1, 0]],  R⁴ = I,  R⁻¹ = R³ = Rᵀ",
    whatIsThis:
      'RubikLens bridges spatial puzzles and linear algebra. Each of the six faces of a 3×3 Rubik’s Cube is encoded as a 3×3 matrix using the numeric color key (White = 1, Yellow = 2, Red = 3, Orange = 4, Green = 5, Blue = 6). Focusing on a single face centered at (0, 0), we represent all nine sticker positions in a 2×9 coordinate matrix C and apply 2×2 orthogonal rotation matrices to predict every sticker’s destination simultaneously.',
    whyNeedIt:
      'Understanding how complex configurations emerge from simple deterministic operations is central to group theory, computer graphics, robotics kinematics, and linear algebra. Matrix transformations reveal why corners, edges, and centers move in disjoint orbits and why repeating a quarter-turn four times always restores the identity state.',
    subsections: [
      {
        title: '1. From Colored Faces to Six 3×3 Matrices',
        content:
          'Every Rubik’s Cube face corresponds to a 3×3 numerical matrix. Turning a face rotates that face’s matrix by 90° and simultaneously shifts the four 3-sticker edge strips on its neighboring faces.',
        points: [
          'Color Encoding: White = 1, Yellow = 2, Red = 3, Orange = 4, Green = 5, Blue = 6.',
          'Synchronized Representations: 3D interactive cube, unfolded 6-face net, and six 3×3 matrices share one underlying state.',
          'Physical Coupling: Every turn updates both the rotated face and its four adjoining neighbor strips.'
        ],
        formula: 'W, Y, R, O, G, B \\in \\{1, 2, 3, 4, 5, 6\\}^{3 \\times 3}'
      },
      {
        title: '2. Coordinate Rotation & Sign Convention',
        content:
          'Placing (0, 0) at the center sticker (position 5) with +x pointing right and +y pointing up, the nine sticker positions form a 2×9 column-vector matrix C. Because positive angle θ rotates counterclockwise, a clockwise 90° turn uses θ = −90°.',
        formula: "R(-90^\\circ) = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}, \\quad R(+90^\\circ) = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}"
      },
      {
        title: '3. Cyclic Sticker Orbits',
        content:
          'A 90° clockwise turn partitions the 9 face positions into three disjoint cycles: corners (1 → 3 → 9 → 7 → 1), edges (2 → 6 → 8 → 4 → 2), and the fixed center (5 → 5).',
        formula: '\\sigma_{\\text{CW}} = (1\\;3\\;9\\;7)(2\\;6\\;8\\;4)(5)'
      },
      {
        title: '4. Order-4 Periodicity & Orthogonal Inverse',
        content:
          'Applying four 90° turns returns every sticker and coordinate to its starting position (R⁴ = I). Because R is orthogonal (RᵀR = I), three clockwise turns equal one counterclockwise turn: R⁻¹ = R³ = Rᵀ.',
        formula: 'R^4 = I, \\quad R^{-1} = R^3 = R^T'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Encode Cube Faces as 3×3 Matrices',
        description: 'Map White=1, Yellow=2, Red=3, Orange=4, Green=5, Blue=6 and apply 90° face turns across the 3D cube, net, and six 3×3 matrices.'
      },
      {
        step: 2,
        title: 'Apply 2×2 Rotation to Coordinate Matrix C',
        description: 'Pack sticker coordinates 1..9 into the 2×9 matrix C and multiply C′ = R(−90°)C to transform all nine positions at once.'
      },
      {
        step: 3,
        title: 'Compare with Disjoint Cycles',
        description: 'Track corners 1→3→9→7→1, edges 2→6→8→4→2, and center 5→5 and verify they produce the exact same arrangement.'
      },
      {
        step: 4,
        title: 'Verify Periodicity & Inverse Symmetry',
        description: 'Step through 90°, 180°, 270°, and 360° to confirm R⁴ = I and R⁻¹ = R³ = Rᵀ.'
      }
    ],
    symbols: [
      { symbol: 'W, Y, R, O, G, B', name: 'Face Matrices', meaning: 'The six 3×3 numerical face matrices of the Rubik’s Cube (values 1–6).' },
      { symbol: 'C', name: 'Coordinate Matrix', meaning: '2×9 matrix whose columns are the [x, y]ᵀ positions of stickers 1 through 9.' },
      { symbol: 'R(-90^\\circ)', name: 'Clockwise Rotation', meaning: '2×2 orthogonal matrix [[0, 1], [−1, 0]] rotating clockwise when +x is right and +y is up.' },
      { symbol: 'R(+90^\\circ)', name: 'Counterclockwise Rotation', meaning: '2×2 orthogonal matrix [[0, −1], [1, 0]], equal to R⁻¹ = R³ = Rᵀ.' },
      { symbol: 'I', name: 'Identity Matrix', meaning: '2×2 identity [[1, 0], [0, 1]] reached after four 90° turns (R⁴ = I).' }
    ],
    additionalFormulas: [
      { label: 'Clockwise 90° Matrix (θ = −90°)', formula: 'R(-90^\\circ) = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}', desc: 'Maps (−1, 1) → (1, 1), matching corner cycle 1 → 3.' },
      { label: 'Counterclockwise 90° Matrix (θ = +90°)', formula: 'R(+90^\\circ) = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}', desc: 'Inverse of clockwise rotation: R(+90°) = R(−90°)⁻¹ = R(−90°)ᵀ.' },
      { label: 'Periodicity (Order 4)', formula: 'R^4 = I', desc: 'Four quarter-turns equal a 360° rotation, restoring the original configuration.' }
    ],
    workedExample: {
      title: 'Rotating Sticker #1 Clockwise by 90°',
      input: 'Sticker #1 starts at top-left coordinate (-1, 1) on the 3×3 face:',
      matrixDisplay: [
        [1, 2, 3],
        [4, 5, 6],
        [7, 8, 9]
      ],
      calculation:
        'R(-90°) · [-1, 1]ᵀ = [[0, 1], [-1, 0]] · [-1, 1]ᵀ = [1, 1]ᵀ (position of sticker 3).\n' +
        'Applying R(-90°) to all 9 columns of C reconstructs [[7, 4, 1], [8, 5, 2], [9, 6, 3]].\n' +
        'Repeating R(-90°) three times gives R³ = [[0, -1], [1, 0]] = R⁻¹ = Rᵀ.',
      output: 'Resulting face after 90° clockwise rotation is [[7, 4, 1], [8, 5, 2], [9, 6, 3]], identical to the cyclic swap (1→3→9→7→1)(2→6→8→4→2)(5).'
    },
    observations: [
      'Turning any face on the Rubik’s Cube changes both that face’s 3×3 matrix and the four neighboring edge strips.',
      'In coordinates with +x right and +y up, clockwise rotation uses θ = −90° ([[0, 1], [−1, 0]]), while [[0, −1], [1, 0]] is counterclockwise.',
      'Corner, edge, and center stickers never mix during a face rotation because rotation preserves distance from the origin.',
      'Three clockwise quarter-turns always equal one counterclockwise quarter-turn (R³ = R⁻¹ = Rᵀ).'
    ],
    applications: [
      { name: '3D Computer Graphics & Game Engines', desc: 'Orthogonal rotation matrices transform vertex coordinates of 3D meshes and puzzles.' },
      { name: 'Group Theory & Puzzle Solvers', desc: 'Cube solvers model face turns as generators of finite permutation groups.' },
      { name: 'Robotics & Mechanical Orientation', desc: 'Repeated discrete rotations rely on orthogonality (R⁻¹ = Rᵀ) to invert movements cleanly.' }
    ],
    keyTakeaways: [
      'A Rubik’s Cube state can be represented exactly as six coupled 3×3 numerical matrices.',
      'Multiplying a 2×9 coordinate matrix C by a 2×2 rotation matrix transforms all nine stickers simultaneously.',
      'Coordinate transformation and cyclic sticker orbits describe the exact same rotation from geometric and combinatorial viewpoints.',
      'Quarter-turn matrices form an order-4 cycle where R⁴ = I and R⁻¹ = R³ = Rᵀ.'
    ]
  },

  25: {
    stepNumber: 25,
    code: '25',
    title: 'CarromLens — Exploring Linear Algebra Through Carrom',
    category: 'Geometric Transformations',
    oneLiner: 'Use coordinate and displacement vectors to describe a striker’s aim and a coin’s movement on a carrom board.',
    formula: '\\mathbf{d} = C - S, \\quad \\|\\mathbf{d}\\|_2 = \\sqrt{d_x^2 + d_y^2}, \\quad \\hat{\\mathbf{d}} = \\frac{\\mathbf{d}}{\\|\\mathbf{d}\\|_2}',
    formulaDisplay: 'd = C − S,  ‖d‖₂ = √(dx² + dy²),  d̂ = d / ‖d‖₂',
    whatIsThis:
      'CarromLens models a 10 × 10 carrom board as a Cartesian coordinate plane. The coin position C and striker position S are vectors. Subtracting S from C gives the direction and distance between them, while normalizing that displacement produces a unit vector that points toward the coin.',
    whyNeedIt:
      'Position vectors and vector operations provide a precise way to describe aiming and movement. Visualizing these operations on a familiar board connects coordinate geometry, vector subtraction, Euclidean distance, and vector addition.',
    subsections: [
      {
        title: 'Board Coordinates and Position Vectors',
        content:
          'The board occupies [0, 10] × [0, 10], with its origin at the bottom-left. The coin C = [c_x, c_y]ᵀ and striker S = [s_x, s_y]ᵀ are position vectors measured from that origin.',
        formula: '\\mathbf{C} = \\begin{bmatrix} c_x \\\\ c_y \\end{bmatrix}, \\quad \\mathbf{S} = \\begin{bmatrix} s_x \\\\ s_y \\end{bmatrix}'
      },
      {
        title: 'Direction, Distance, and Normalization',
        content:
          'The displacement d = C − S points from the striker to the coin. Its Euclidean norm gives the straight-line distance. Dividing d by its norm gives a length-one aim direction; when C = S, the distance is zero and a unit direction is undefined.',
        formula: '\\mathbf{d} = \\mathbf{C} - \\mathbf{S}, \\quad \\hat{\\mathbf{d}} = \\frac{\\mathbf{d}}{\\|\\mathbf{d}\\|_2} \\quad (\\|\\mathbf{d}\\|_2 \\ne 0)'
      },
      {
        title: 'Coin Movement by Vector Addition',
        content:
          'A displacement Δr updates the coin position by addition. Repeating the same displacement n times gives Cₙ = C₀ + nΔr, with positions clamped to the board boundaries.',
        formula: '\\mathbf{C}_{n+1} = \\mathbf{C}_n + \\Delta\\mathbf{r}, \\quad \\mathbf{C}_n = \\mathbf{C}_0 + n\\Delta\\mathbf{r}'
      }
    ],
    howItWorks: [
      {
        step: 1,
        title: 'Place the Coin and Striker',
        description: 'Read each draggable piece as a position vector on the 10 × 10 coordinate board.'
      },
      {
        step: 2,
        title: 'Subtract Positions',
        description: 'Compute d = C − S to get the horizontal and vertical offsets from striker to coin.'
      },
      {
        step: 3,
        title: 'Measure and Normalize',
        description: 'Calculate the Euclidean distance ‖d‖₂ and divide by it to obtain a unit aim direction when the positions differ.'
      },
      {
        step: 4,
        title: 'Add a Displacement',
        description: 'Advance the coin by adding Δr to its current position and keep each coordinate within [0, 10].'
      }
    ],
    symbols: [
      { symbol: 'C', name: 'Coin Position', meaning: 'The coin’s 2D coordinate vector on the board.' },
      { symbol: 'S', name: 'Striker Position', meaning: 'The striker’s 2D coordinate vector on the board.' },
      { symbol: 'd = C − S', name: 'Displacement Vector', meaning: 'The vector pointing from the striker to the coin.' },
      { symbol: '‖d‖₂', name: 'Euclidean Distance', meaning: 'The straight-line distance between the striker and coin.' },
      { symbol: 'd̂', name: 'Unit Direction Vector', meaning: 'A length-one vector pointing in the direction from striker to coin.' },
      { symbol: 'Δr', name: 'Movement Displacement', meaning: 'The vector added to the coin position for each movement step.' }
    ],
    workedExample: {
      title: 'Finding the Aim Direction',
      input: 'Let the coin be C = [4, 4]ᵀ and the striker be S = [7, 1]ᵀ:',
      matrixDisplay: [
        [4, 4],
        [7, 1]
      ],
      calculation:
        'd = C − S = [4 − 7, 4 − 1]ᵀ = [−3, 3]ᵀ\n' +
        '‖d‖₂ = √((−3)² + 3²) = √18 ≈ 4.243\n' +
        'd̂ = [−3, 3]ᵀ / √18 ≈ [−0.707, 0.707]ᵀ',
      output: 'The coin lies 3 units left and 3 units above the striker; the unit vector points diagonally toward it.'
    },
    observations: [
      'Dragging either piece changes the displacement vector and distance immediately.',
      'The unit direction has length one and preserves the direction of the original displacement.',
      'When the striker and coin overlap, no unit direction exists because normalizing the zero vector would divide by zero.',
      'Adding a displacement changes a position vector while keeping the result within the board boundaries.'
    ],
    applications: [
      { name: 'Robot Navigation', desc: 'Represent a target offset as a vector and normalize it to obtain a heading direction.' },
      { name: 'Computer Game Movement', desc: 'Use position and displacement vectors to update objects across a bounded play area.' },
      { name: 'Motion Planning', desc: 'Measure distances and plan directional steps between a current position and a target.' }
    ],
    keyTakeaways: [
      'A position on the board is represented by a 2D vector.',
      'Subtracting two position vectors gives the direction and distance between them.',
      'Normalizing a nonzero displacement creates a unit direction vector.',
      'Vector addition updates position, while clamping keeps movement inside the board.'
    ]
  }
};

