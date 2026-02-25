from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        screen_time_hours = data.get('screen_time')
        
        # Validation
        if screen_time_hours is None:
            return jsonify({'error': 'Screen time is required'}), 400
            
        screen_time = float(screen_time_hours)
        
        if screen_time < 0 or screen_time > 10:
            return jsonify({'error': 'Screen time must be between 0 and 10 hours'}), 400
            
        # Calculation
        # SGPA = 10 - (Screen_Time * 0.5)
        sgpa = 10 - (screen_time * 0.5)
        
        # Status Categorization logic
        if sgpa >= 8.5:
            status = 'Excellent'
            badge = '🏆'
        elif sgpa >= 7.0:
            status = 'Good'
            badge = '🌟'
        elif sgpa >= 6.0:
            status = 'Average'
            badge = '📊'
        else:
            status = 'Needs Improvement'
            badge = '⚠️'
            
        return jsonify({
            'predicted_sgpa': round(sgpa, 2),
            'status': status,
            'badge': badge
        })

    except ValueError:
        return jsonify({'error': 'Invalid input type. Please enter a number.'}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    # run in threaded mode for development
    app.run(debug=True, port=5000)
