# Multi-User Face & Pet to 3D Cartoon Converter

A web application that scans faces and pets using cameras and converts them into 3D cartoon models with accessories in real-time.

## Features

- 👥 **Multi-User Support**: Support for 2 users simultaneously with separate camera feeds
- 🎥 **Camera Integration**: Access webcams to capture faces and pets
- 🎭 **Face Detection**: Uses MediaPipe for accurate face landmark detection
- 🐾 **Pet Detection**: Detects and converts pets into 3D cartoon models
- 🎨 **3D Cartoon Generation**: Creates stylized 3D cartoon characters based on faces and pets
- 🎧 **Accessories System**: Add headphones, clothing, hats, and pet accessories
- 🎪 **Interactive 3D Models**: View and rotate cartoon avatars with smooth animations
- 📱 **Responsive Design**: Works on desktop and mobile devices

## How to Use

1. **Open the Application**: Open `index.html` in a modern web browser
2. **Start Cameras**: 
   - Click "Start Camera" for User 1 and User 2 to access webcams
   - Click "Start Pet Camera" to access camera for pet detection
3. **Position Faces/Pets**: Make sure faces and pets are clearly visible in camera views
4. **Scan Faces/Pets**: 
   - Click "Scan Face" for each user to capture and convert to 3D
   - Click "Scan Pet" to capture and convert pet to 3D
5. **Add Accessories**: Choose from headphones, clothing, hats, and pet accessories
6. **View Your Cartoons**: Watch as 3D cartoon avatars appear with accessories and rotate
7. **Reset**: Click "Reset" buttons to start over with new scans

## Technical Details

### Technologies Used
- **HTML5**: Structure and layout
- **CSS3**: Modern styling with gradients and animations
- **JavaScript (ES6+)**: Core application logic
- **Three.js**: 3D graphics rendering
- **MediaPipe**: Face landmark detection
- **TensorFlow.js**: Pet detection with COCO-SSD
- **WebRTC**: Camera access

### Browser Requirements
- Modern browser with WebRTC support
- Camera permissions
- JavaScript enabled

### File Structure
```
/
├── index.html          # Main HTML file
├── styles.css          # CSS styling
├── script.js           # JavaScript application logic
└── README.md           # This file
```

## Features Breakdown

### Face Detection
- Uses MediaPipe Face Mesh for 468 facial landmarks
- Real-time face tracking and detection
- Visual feedback with green dots showing detected landmarks

### 3D Model Generation
- Creates cartoon-style heads with custom geometry for users
- Creates cartoon-style pet models with ears, tail, and body
- Adds facial features (eyes, nose, mouth) for humans
- Random skin tone selection for variety
- Smooth animations and rotations for all models
- Pet-specific animations including tail wagging

### User Interface
- Modern gradient design with glassmorphism effects
- Multi-user layout with separate sections for each user and pet
- Responsive layout for all screen sizes
- Loading animations during processing
- Clear instructions and feedback
- Interactive accessories selection system

## Customization

You can easily customize the application by modifying:

- **Colors**: Change the gradient backgrounds in `styles.css`
- **3D Models**: Modify the geometry and materials in `script.js`
- **Accessories**: Add new accessories by creating new functions in `script.js`
- **Animations**: Adjust rotation speeds and effects
- **UI Elements**: Update button styles and layouts
- **Pet Models**: Customize pet appearance and animations

## Troubleshooting

### Camera Not Working
- Ensure you've granted camera permissions
- Try refreshing the page
- Check if another application is using the camera

### Face Not Detected
- Ensure good lighting
- Position your face clearly in the camera view
- Try moving closer or further from the camera

### 3D Model Not Appearing
- Wait for the processing to complete
- Check browser console for any errors
- Try refreshing the page

## Future Enhancements

Potential improvements for the application:
- More detailed facial feature mapping
- Additional cartoon styles and themes
- More pet breeds and customization options
- Export functionality for 3D models
- Social sharing features
- Advanced customization options
- Real-time collaboration features
- Voice recognition for character interactions

## License

This project is open source and available under the MIT License.
