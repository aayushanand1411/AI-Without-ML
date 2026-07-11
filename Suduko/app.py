from flask import Flask, render_template, request, jsonify
from solver import solve

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/solve", methods=["POST"])
def solve_sudoku():

    data = request.get_json()

    board = data["board"]

    if solve(board):

        return jsonify({
            "success": True,
            "board": board
        })

    return jsonify({
        "success": False
    })


if __name__ == "__main__":
    app.run(debug=True)