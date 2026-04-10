from flask import Flask

app = Flask(__name__)

@app.route('/')
def home():
    return "Hello! Your Flask app is working!"

if __name__ == '__main__':
    print("=" * 50)
    print("Starting Flask Development Server...")
    print("=" * 50)
    print("\n➡️  Open your browser and go to: http://127.0.0.1:5000")
    print("➡️  Press CTRL+C to stop the server\n")
    print("=" * 50)
    app.run(debug=True, host='127.0.0.1', port=5000)