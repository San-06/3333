class MultiUserFaceTo3DCartoon {
    constructor() {
        this.users = {
            user1: {
                video: document.getElementById('video1'),
                canvas: document.getElementById('canvas1'),
                overlay: document.getElementById('overlay1'),
                modelContainer: document.getElementById('model-container1'),
                startBtn: document.getElementById('startBtn1'),
                scanBtn: document.getElementById('scanBtn1'),
                resetBtn: document.getElementById('resetBtn1'),
                faceMesh: null,
                faceLandmarks: null,
                scene: null,
                camera: null,
                renderer: null,
                character: null,
                accessories: {}
            },
            user2: {
                video: document.getElementById('video2'),
                canvas: document.getElementById('canvas2'),
                overlay: document.getElementById('overlay2'),
                modelContainer: document.getElementById('model-container2'),
                startBtn: document.getElementById('startBtn2'),
                scanBtn: document.getElementById('scanBtn2'),
                resetBtn: document.getElementById('resetBtn2'),
                faceMesh: null,
                faceLandmarks: null,
                scene: null,
                camera: null,
                renderer: null,
                character: null,
                accessories: {}
            }
        };

        this.pet = {
            video: document.getElementById('petVideo'),
            canvas: document.getElementById('petCanvas'),
            overlay: document.getElementById('petOverlay'),
            modelContainer: document.getElementById('pet-model-container'),
            startBtn: document.getElementById('startPetBtn'),
            scanBtn: document.getElementById('scanPetBtn'),
            resetBtn: document.getElementById('resetPetBtn'),
            model: null,
            scene: null,
            camera: null,
            renderer: null,
            petCharacter: null,
            accessories: {}
        };

        this.loading = document.getElementById('loading');
        this.cocoModel = null;
        
        this.initializeElements();
        this.setupAccessories();
        this.initializePetDetection();
    }

    initializeElements() {
        // User 1 controls
        this.users.user1.startBtn.addEventListener('click', () => this.startCamera('user1'));
        this.users.user1.scanBtn.addEventListener('click', () => this.scanFace('user1'));
        this.users.user1.resetBtn.addEventListener('click', () => this.reset('user1'));

        // User 2 controls
        this.users.user2.startBtn.addEventListener('click', () => this.startCamera('user2'));
        this.users.user2.scanBtn.addEventListener('click', () => this.scanFace('user2'));
        this.users.user2.resetBtn.addEventListener('click', () => this.reset('user2'));

        // Pet controls
        this.pet.startBtn.addEventListener('click', () => this.startPetCamera());
        this.pet.scanBtn.addEventListener('click', () => this.scanPet());
        this.pet.resetBtn.addEventListener('click', () => this.resetPet());
    }

    async startCamera(userId) {
        const user = this.users[userId];
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: 640, 
                    height: 480,
                    facingMode: 'user'
                } 
            });
            
            user.video.srcObject = stream;
            user.video.play();
            
            user.scanBtn.disabled = false;
            user.startBtn.textContent = 'Camera Active';
            user.startBtn.disabled = true;
            
            this.initializeFaceMesh(userId);
            this.setupThreeJS(userId);
            
        } catch (error) {
            console.error(`Error accessing camera for ${userId}:`, error);
            alert(`Unable to access camera for ${userId}. Please check permissions.`);
        }
    }

    async startPetCamera() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: 640, 
                    height: 480
                } 
            });
            
            this.pet.video.srcObject = stream;
            this.pet.video.play();
            
            this.pet.scanBtn.disabled = false;
            this.pet.startBtn.textContent = 'Pet Camera Active';
            this.pet.startBtn.disabled = true;
            
            this.setupPetThreeJS();
            
        } catch (error) {
            console.error('Error accessing pet camera:', error);
            alert('Unable to access pet camera. Please check permissions.');
        }
    }

    initializeFaceMesh(userId) {
        const user = this.users[userId];
        user.faceMesh = new FaceMesh({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
            }
        });

        user.faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        user.faceMesh.onResults((results) => {
            if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
                user.faceLandmarks = results.multiFaceLandmarks[0];
                this.drawFaceLandmarks(userId);
            }
        });

        // Start processing
        const processFrame = () => {
            if (user.video.readyState === 4) {
                user.faceMesh.send({ image: user.video });
            }
            requestAnimationFrame(processFrame);
        };
        processFrame();
    }

    drawFaceLandmarks(userId) {
        const user = this.users[userId];
        if (!user.faceLandmarks) return;
        
        user.canvas.width = user.video.videoWidth;
        user.canvas.height = user.video.videoHeight;
        
        const ctx = user.canvas.getContext('2d');
        ctx.clearRect(0, 0, user.canvas.width, user.canvas.height);
        ctx.drawImage(user.video, 0, 0);
        
        // Draw face landmarks
        ctx.fillStyle = '#00ff00';
        user.faceLandmarks.forEach((landmark, index) => {
            const x = landmark.x * user.canvas.width;
            const y = landmark.y * user.canvas.height;
            
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, 2 * Math.PI);
            ctx.fill();
        });
    }

    async scanFace(userId) {
        const user = this.users[userId];
        if (!user.faceLandmarks) {
            alert(`Please position your face in the camera view for ${userId}!`);
            return;
        }

        this.showLoading(true);
        
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));
            this.generate3DCartoon(userId);
        } catch (error) {
            console.error(`Error scanning face for ${userId}:`, error);
            alert(`Error processing face scan for ${userId}. Please try again.`);
        } finally {
            this.showLoading(false);
        }
    }

    async scanPet() {
        this.showLoading(true);
        
        try {
            // Simulate pet detection
            await new Promise(resolve => setTimeout(resolve, 2000));
            this.generate3DPet();
        } catch (error) {
            console.error('Error scanning pet:', error);
            alert('Error processing pet scan. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    generate3DCartoon(userId) {
        const user = this.users[userId];
        this.clearModel(userId);
        
        // Create cartoon head
        const headGeometry = this.createHeadGeometry();
        const headMaterial = this.createCartoonMaterial();
        const head = new THREE.Mesh(headGeometry, headMaterial);
        
        // Add facial features
        const eyes = this.createEyes();
        const nose = this.createNose();
        const mouth = this.createMouth();
        
        // Create character group
        user.character = new THREE.Group();
        user.character.add(head);
        user.character.add(eyes);
        user.character.add(nose);
        user.character.add(mouth);
        
        // Position and scale
        user.character.position.set(0, 0, 0);
        user.character.scale.set(2, 2, 2);
        
        user.scene.add(user.character);
        
        // Add animation
        this.animateCharacter(user.character);
        
        // Update placeholder
        this.updateModelPlaceholder(userId);
    }

    generate3DPet() {
        this.clearPetModel();
        
        // Create pet body
        const bodyGeometry = new THREE.SphereGeometry(0.8, 32, 32);
        const bodyMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x8B4513, // Brown
            flatShading: true 
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        
        // Create head
        const headGeometry = new THREE.SphereGeometry(0.6, 32, 32);
        const headMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x8B4513,
            flatShading: true 
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.set(0, 0.8, 0);
        
        // Create ears
        const earGeometry = new THREE.ConeGeometry(0.2, 0.4, 8);
        const earMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x654321,
            flatShading: true 
        });
        
        const leftEar = new THREE.Mesh(earGeometry, earMaterial);
        leftEar.position.set(-0.3, 1.2, 0);
        leftEar.rotation.z = -0.3;
        
        const rightEar = new THREE.Mesh(earGeometry, earMaterial);
        rightEar.position.set(0.3, 1.2, 0);
        rightEar.rotation.z = 0.3;
        
        // Create tail
        const tailGeometry = new THREE.CylinderGeometry(0.1, 0.05, 1, 8);
        const tailMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x8B4513,
            flatShading: true 
        });
        const tail = new THREE.Mesh(tailGeometry, tailMaterial);
        tail.position.set(0, 0, -0.8);
        tail.rotation.x = Math.PI / 4;
        
        // Create pet character
        this.pet.petCharacter = new THREE.Group();
        this.pet.petCharacter.add(body);
        this.pet.petCharacter.add(head);
        this.pet.petCharacter.add(leftEar);
        this.pet.petCharacter.add(rightEar);
        this.pet.petCharacter.add(tail);
        
        this.pet.petCharacter.position.set(0, 0, 0);
        this.pet.petCharacter.scale.set(1.5, 1.5, 1.5);
        
        this.pet.scene.add(this.pet.petCharacter);
        
        // Add animation
        this.animatePet(this.pet.petCharacter);
        
        // Update placeholder
        this.updatePetPlaceholder();
    }

    createHeadGeometry() {
        const geometry = new THREE.SphereGeometry(1, 32, 32);
        const vertices = geometry.attributes.position.array;
        
        for (let i = 0; i < vertices.length; i += 3) {
            const x = vertices[i];
            const y = vertices[i + 1];
            const z = vertices[i + 2];
            
            if (y > 0) {
                vertices[i + 1] = y * 1.1;
            }
            
            if (x > 0.3 && y > -0.2 && y < 0.3) {
                vertices[i] = x * 1.05;
            }
            if (x < -0.3 && y > -0.2 && y < 0.3) {
                vertices[i] = x * 1.05;
            }
        }
        
        geometry.attributes.position.needsUpdate = true;
        geometry.computeVertexNormals();
        return geometry;
    }

    createCartoonMaterial() {
        const colors = [0xffdbac, 0xf4c2a1, 0xe6a57e, 0xd4a574];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        return new THREE.MeshLambertMaterial({
            color: randomColor,
            flatShading: true
        });
    }

    createEyes() {
        const eyeGroup = new THREE.Group();
        
        const leftEyeGeometry = new THREE.SphereGeometry(0.15, 16, 16);
        const eyeMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const leftEye = new THREE.Mesh(leftEyeGeometry, eyeMaterial);
        leftEye.position.set(-0.3, 0.2, 0.7);
        
        const rightEye = leftEye.clone();
        rightEye.position.set(0.3, 0.2, 0.7);
        
        const pupilGeometry = new THREE.SphereGeometry(0.08, 16, 16);
        const pupilMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
        
        const leftPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
        leftPupil.position.set(-0.3, 0.2, 0.8);
        
        const rightPupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
        rightPupil.position.set(0.3, 0.2, 0.8);
        
        eyeGroup.add(leftEye);
        eyeGroup.add(rightEye);
        eyeGroup.add(leftPupil);
        eyeGroup.add(rightPupil);
        
        return eyeGroup;
    }

    createNose() {
        const noseGeometry = new THREE.ConeGeometry(0.1, 0.2, 8);
        const noseMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xffdbac,
            flatShading: true 
        });
        const nose = new THREE.Mesh(noseGeometry, noseMaterial);
        nose.position.set(0, 0.1, 0.8);
        nose.rotation.x = Math.PI;
        return nose;
    }

    createMouth() {
        const mouthGeometry = new THREE.TorusGeometry(0.2, 0.05, 8, 16, Math.PI);
        const mouthMaterial = new THREE.MeshLambertMaterial({ color: 0xff69b4 });
        const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
        mouth.position.set(0, -0.2, 0.7);
        mouth.rotation.z = Math.PI;
        return mouth;
    }

    setupThreeJS(userId) {
        const user = this.users[userId];
        
        user.scene = new THREE.Scene();
        user.scene.background = new THREE.Color(0xf0f0f0);
        
        user.camera = new THREE.PerspectiveCamera(
            75,
            user.modelContainer.clientWidth / user.modelContainer.clientHeight,
            0.1,
            1000
        );
        user.camera.position.z = 5;
        
        user.renderer = new THREE.WebGLRenderer({ antialias: true });
        user.renderer.setSize(
            user.modelContainer.clientWidth,
            user.modelContainer.clientHeight
        );
        user.renderer.shadowMap.enabled = true;
        user.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        user.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        directionalLight.castShadow = true;
        user.scene.add(directionalLight);
        
        user.modelContainer.appendChild(user.renderer.domElement);
        
        // Start render loop
        this.animateUser(userId);
    }

    setupPetThreeJS() {
        this.pet.scene = new THREE.Scene();
        this.pet.scene.background = new THREE.Color(0xf0f0f0);
        
        this.pet.camera = new THREE.PerspectiveCamera(
            75,
            this.pet.modelContainer.clientWidth / this.pet.modelContainer.clientHeight,
            0.1,
            1000
        );
        this.pet.camera.position.z = 5;
        
        this.pet.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.pet.renderer.setSize(
            this.pet.modelContainer.clientWidth,
            this.pet.modelContainer.clientHeight
        );
        this.pet.renderer.shadowMap.enabled = true;
        this.pet.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.pet.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        directionalLight.castShadow = true;
        this.pet.scene.add(directionalLight);
        
        this.pet.modelContainer.appendChild(this.pet.renderer.domElement);
        
        // Start render loop
        this.animatePetScene();
    }

    animateUser(userId) {
        const user = this.users[userId];
        const animate = () => {
            if (user.renderer && user.scene && user.camera) {
                user.renderer.render(user.scene, user.camera);
            }
            requestAnimationFrame(animate);
        };
        animate();
    }

    animatePetScene() {
        const animate = () => {
            if (this.pet.renderer && this.pet.scene && this.pet.camera) {
                this.pet.renderer.render(this.pet.scene, this.pet.camera);
            }
            requestAnimationFrame(animate);
        };
        animate();
    }

    animateCharacter(character) {
        const animate = () => {
            if (character) {
                character.rotation.y += 0.01;
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    animatePet(petCharacter) {
        const animate = () => {
            if (petCharacter) {
                petCharacter.rotation.y += 0.005;
                // Add tail wagging
                const tail = petCharacter.children[4]; // Tail is the 5th child
                if (tail) {
                    tail.rotation.x = Math.PI / 4 + Math.sin(Date.now() * 0.005) * 0.2;
                }
                requestAnimationFrame(animate);
            }
        };
        animate();
    }

    setupAccessories() {
        const accessoryBtns = document.querySelectorAll('.accessory-btn');
        accessoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.type;
                const style = btn.dataset.style;
                
                // Toggle active state
                btn.classList.toggle('active');
                
                // Apply accessory to all active characters
                this.applyAccessory(type, style, btn.classList.contains('active'));
            });
        });
    }

    applyAccessory(type, style, isActive) {
        // Apply to user characters
        Object.keys(this.users).forEach(userId => {
            if (this.users[userId].character) {
                if (isActive) {
                    this.addAccessoryToCharacter(this.users[userId].character, type, style);
                } else {
                    this.removeAccessoryFromCharacter(this.users[userId].character, type);
                }
            }
        });
        
        // Apply to pet if it's a pet accessory
        if (type.startsWith('pet-') && this.pet.petCharacter) {
            if (isActive) {
                this.addAccessoryToPet(this.pet.petCharacter, type, style);
            } else {
                this.removeAccessoryFromPet(this.pet.petCharacter, type);
            }
        }
    }

    addAccessoryToCharacter(character, type, style) {
        let accessory;
        
        switch (type) {
            case 'headphones':
                accessory = this.createHeadphones(style);
                break;
            case 'hat':
                accessory = this.createHat(style);
                break;
            case 'shirt':
                accessory = this.createShirt(style);
                break;
            default:
                return;
        }
        
        if (accessory) {
            accessory.userData = { type: type, style: style };
            character.add(accessory);
        }
    }

    removeAccessoryFromCharacter(character, type) {
        const accessoriesToRemove = [];
        character.children.forEach(child => {
            if (child.userData && child.userData.type === type) {
                accessoriesToRemove.push(child);
            }
        });
        accessoriesToRemove.forEach(accessory => character.remove(accessory));
    }

    addAccessoryToPet(petCharacter, type, style) {
        let accessory;
        
        switch (type) {
            case 'pet-collar':
                accessory = this.createPetCollar(style);
                break;
            case 'pet-hat':
                accessory = this.createPetHat(style);
                break;
            case 'pet-bowtie':
                accessory = this.createPetBowtie(style);
                break;
            case 'pet-bandana':
                accessory = this.createPetBandana(style);
                break;
            default:
                return;
        }
        
        if (accessory) {
            accessory.userData = { type: type, style: style };
            petCharacter.add(accessory);
        }
    }

    removeAccessoryFromPet(petCharacter, type) {
        const accessoriesToRemove = [];
        petCharacter.children.forEach(child => {
            if (child.userData && child.userData.type === type) {
                accessoriesToRemove.push(child);
            }
        });
        accessoriesToRemove.forEach(accessory => petCharacter.remove(accessory));
    }

    createHeadphones(style) {
        const headphoneGroup = new THREE.Group();
        
        // Headband
        const headbandGeometry = new THREE.TorusGeometry(0.8, 0.05, 8, 16, Math.PI);
        const headbandMaterial = new THREE.MeshLambertMaterial({ 
            color: style === 'gaming' ? 0xff0000 : 0x333333 
        });
        const headband = new THREE.Mesh(headbandGeometry, headbandMaterial);
        headband.position.set(0, 0.3, 0);
        headband.rotation.x = Math.PI / 2;
        
        // Earcups
        const earcupGeometry = new THREE.SphereGeometry(0.2, 16, 16);
        const earcupMaterial = new THREE.MeshLambertMaterial({ 
            color: style === 'gaming' ? 0xff0000 : 0x333333 
        });
        
        const leftEarcup = new THREE.Mesh(earcupGeometry, earcupMaterial);
        leftEarcup.position.set(-0.6, 0.2, 0);
        
        const rightEarcup = new THREE.Mesh(earcupGeometry, earcupMaterial);
        rightEarcup.position.set(0.6, 0.2, 0);
        
        headphoneGroup.add(headband);
        headphoneGroup.add(leftEarcup);
        headphoneGroup.add(rightEarcup);
        
        return headphoneGroup;
    }

    createHat(style) {
        const hatGroup = new THREE.Group();
        
        if (style === 'cap') {
            // Baseball cap
            const capGeometry = new THREE.SphereGeometry(0.6, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
            const capMaterial = new THREE.MeshLambertMaterial({ color: 0x0000ff });
            const cap = new THREE.Mesh(capGeometry, capMaterial);
            cap.position.set(0, 0.4, 0);
            hatGroup.add(cap);
            
            // Brim
            const brimGeometry = new THREE.CylinderGeometry(0.7, 0.7, 0.05, 16);
            const brimMaterial = new THREE.MeshLambertMaterial({ color: 0x0000ff });
            const brim = new THREE.Mesh(brimGeometry, brimMaterial);
            brim.position.set(0, 0.2, 0);
            brim.rotation.x = Math.PI / 2;
            hatGroup.add(brim);
        } else if (style === 'beanie') {
            // Beanie
            const beanieGeometry = new THREE.SphereGeometry(0.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
            const beanieMaterial = new THREE.MeshLambertMaterial({ color: 0xff69b4 });
            const beanie = new THREE.Mesh(beanieGeometry, beanieMaterial);
            beanie.position.set(0, 0.3, 0);
            hatGroup.add(beanie);
        }
        
        return hatGroup;
    }

    createShirt(style) {
        const shirtGroup = new THREE.Group();
        
        // Basic shirt geometry
        const shirtGeometry = new THREE.CylinderGeometry(0.8, 0.6, 1.5, 16);
        const shirtMaterial = new THREE.MeshLambertMaterial({ 
            color: style === 'hoodie' ? 0x8B4513 : 
                   style === 'dress' ? 0xff69b4 : 
                   style === 'suit' ? 0x000000 : 0xffffff 
        });
        const shirt = new THREE.Mesh(shirtGeometry, shirtMaterial);
        shirt.position.set(0, -1.2, 0);
        shirtGroup.add(shirt);
        
        return shirtGroup;
    }

    createPetCollar(style) {
        const collarGeometry = new THREE.TorusGeometry(0.4, 0.05, 8, 16);
        const collarMaterial = new THREE.MeshLambertMaterial({ 
            color: style === 'leather' ? 0x8B4513 : 0xff0000 
        });
        const collar = new THREE.Mesh(collarGeometry, collarMaterial);
        collar.position.set(0, 0.2, 0);
        collar.rotation.x = Math.PI / 2;
        return collar;
    }

    createPetHat(style) {
        const hatGeometry = new THREE.ConeGeometry(0.3, 0.4, 8);
        const hatMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
        const hat = new THREE.Mesh(hatGeometry, hatMaterial);
        hat.position.set(0, 0.8, 0);
        return hat;
    }

    createPetBowtie(style) {
        const bowtieGeometry = new THREE.BoxGeometry(0.2, 0.1, 0.05);
        const bowtieMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
        const bowtie = new THREE.Mesh(bowtieGeometry, bowtieMaterial);
        bowtie.position.set(0, 0.1, 0.4);
        return bowtie;
    }

    createPetBandana(style) {
        const bandanaGeometry = new THREE.PlaneGeometry(0.8, 0.3);
        const bandanaMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xff69b4,
            side: THREE.DoubleSide 
        });
        const bandana = new THREE.Mesh(bandanaGeometry, bandanaMaterial);
        bandana.position.set(0, 0.3, 0.3);
        bandana.rotation.x = Math.PI / 6;
        return bandana;
    }

    clearModel(userId) {
        const user = this.users[userId];
        while (user.scene.children.length > 0) {
            const child = user.scene.children[0];
            if (child !== user.camera) {
                user.scene.remove(child);
            }
        }
    }

    clearPetModel() {
        while (this.pet.scene.children.length > 0) {
            const child = this.pet.scene.children[0];
            if (child !== this.pet.camera) {
                this.pet.scene.remove(child);
            }
        }
    }

    updateModelPlaceholder(userId) {
        const user = this.users[userId];
        const placeholder = user.modelContainer.querySelector('.placeholder');
        if (placeholder) {
            placeholder.style.display = 'none';
        }
    }

    updatePetPlaceholder() {
        const placeholder = this.pet.modelContainer.querySelector('.placeholder');
        if (placeholder) {
            placeholder.style.display = 'none';
        }
    }

    showLoading(show) {
        this.loading.style.display = show ? 'flex' : 'none';
    }

    reset(userId) {
        const user = this.users[userId];
        
        if (user.video.srcObject) {
            const tracks = user.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            user.video.srcObject = null;
        }
        
        user.startBtn.textContent = 'Start Camera';
        user.startBtn.disabled = false;
        user.scanBtn.disabled = true;
        
        this.clearModel(userId);
        
        const placeholder = user.modelContainer.querySelector('.placeholder');
        if (placeholder) {
            placeholder.style.display = 'block';
        }
        
        user.faceLandmarks = null;
    }

    resetPet() {
        if (this.pet.video.srcObject) {
            const tracks = this.pet.video.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.pet.video.srcObject = null;
        }
        
        this.pet.startBtn.textContent = 'Start Pet Camera';
        this.pet.startBtn.disabled = false;
        this.pet.scanBtn.disabled = true;
        
        this.clearPetModel();
        
        const placeholder = this.pet.modelContainer.querySelector('.placeholder');
        if (placeholder) {
            placeholder.style.display = 'block';
        }
    }

    initializePetDetection() {
        // Initialize COCO-SSD model for pet detection
        cocoSsd.load().then(model => {
            this.cocoModel = model;
            console.log('Pet detection model loaded');
        });
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MultiUserFaceTo3DCartoon();
});